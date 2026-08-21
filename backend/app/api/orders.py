import uuid
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.models import (
    User, UserRole, Order, OrderStatus, OrderType, PaymentType,
    AgentProfile, AgentStatus, OrderTrackingHistory
)
from app.schemas.schemas import (
    QuoteRequest, QuoteResponse, OrderCreateRequest, OrderOut,
    OrderStatusUpdateRequest, OrderRescheduleRequest, OrderAssignRequest
)
from app.services.pricing_engine import calculate_order_price, detect_zone_by_pincode, get_pincode_coordinates
from app.services.assignment_engine import find_nearest_agent_for_order, assign_agent_to_order
from app.services.notification_service import send_status_notification

router = APIRouter(prefix="/orders", tags=["Orders"])

def generate_tracking_number() -> str:
    hex_str = uuid.uuid4().hex[:8].upper()
    return f"TRK-2026-{hex_str}"

@router.post("/quote", response_model=QuoteResponse)
def get_pricing_quote(req: QuoteRequest, db: Session = Depends(get_db)):
    pricing = calculate_order_price(
        db=db,
        pickup_pincode=req.pickup_pincode,
        drop_pincode=req.drop_pincode,
        length_cm=req.length_cm,
        width_cm=req.width_cm,
        height_cm=req.height_cm,
        actual_weight_kg=req.actual_weight_kg,
        order_type=req.order_type,
        payment_type=req.payment_type
    )
    return QuoteResponse(**pricing)

@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(req: OrderCreateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    customer_id = current_user.id
    if current_user.role == UserRole.ADMIN and req.customer_id:
        customer_id = req.customer_id

    pickup_zone = detect_zone_by_pincode(db, req.pickup_pincode)
    drop_zone = detect_zone_by_pincode(db, req.drop_pincode)

    def_p_lat, def_p_lng = get_pincode_coordinates(db, req.pickup_pincode)
    def_d_lat, def_d_lng = get_pincode_coordinates(db, req.drop_pincode)

    p_lat = req.pickup_lat if req.pickup_lat is not None else def_p_lat
    p_lng = req.pickup_lng if req.pickup_lng is not None else def_p_lng
    d_lat = req.drop_lat if req.drop_lat is not None else def_d_lat
    d_lng = req.drop_lng if req.drop_lng is not None else def_d_lng

    pricing = calculate_order_price(
        db=db,
        pickup_pincode=req.pickup_pincode,
        drop_pincode=req.drop_pincode,
        length_cm=req.length_cm,
        width_cm=req.width_cm,
        height_cm=req.height_cm,
        actual_weight_kg=req.actual_weight_kg,
        order_type=req.order_type,
        payment_type=req.payment_type
    )

    tracking_number = generate_tracking_number()
    order = Order(
        tracking_number=tracking_number,
        customer_id=customer_id,
        order_type=req.order_type,
        payment_type=req.payment_type,
        pickup_name=req.pickup_name,
        pickup_phone=req.pickup_phone,
        pickup_address=req.pickup_address,
        pickup_pincode=req.pickup_pincode.strip(),
        pickup_zone_id=pickup_zone.id if pickup_zone else None,
        pickup_lat=p_lat,
        pickup_lng=p_lng,
        drop_name=req.drop_name,
        drop_phone=req.drop_phone,
        drop_address=req.drop_address,
        drop_pincode=req.drop_pincode.strip(),
        drop_zone_id=drop_zone.id if drop_zone else None,
        drop_lat=d_lat,
        drop_lng=d_lng,
        length_cm=req.length_cm,
        width_cm=req.width_cm,
        height_cm=req.height_cm,
        actual_weight_kg=req.actual_weight_kg,
        volumetric_weight_kg=pricing["volumetric_weight_kg"],
        chargeable_weight_kg=pricing["chargeable_weight_kg"],
        is_intra_zone=pricing["is_intra_zone"],
        base_shipping_charge=pricing["base_shipping_charge"],
        weight_surcharge=pricing["weight_surcharge"],
        cod_surcharge=pricing["cod_surcharge"],
        total_amount=pricing["total_amount"],
        status=OrderStatus.CREATED,
        attempt_count=1
    )
    db.add(order)
    db.flush()

    init_history = OrderTrackingHistory(
        order_id=order.id,
        from_status=None,
        to_status=OrderStatus.CREATED.value,
        actor_id=current_user.id,
        actor_name=current_user.name,
        actor_role=current_user.role.value,
        notes=f"Order booked successfully ({req.order_type.value}, {req.payment_type.value}, ₹{pricing['total_amount']:.2f}).",
        location_lat=p_lat,
        location_lng=p_lng
    )
    db.add(init_history)
    db.commit()
    db.refresh(order)

    best_agent, dist, strategy = find_nearest_agent_for_order(
        db=db,
        pickup_lat=p_lat,
        pickup_lng=p_lng,
        pickup_zone_id=order.pickup_zone_id
    )
    if best_agent:
        assign_agent_to_order(
            db=db,
            order=order,
            agent=best_agent,
            actor_id=current_user.id,
            actor_name="Auto-Assignment Engine",
            actor_role="SYSTEM",
            assignment_method=f"Nearest Agent ({dist} km, {strategy})"
        )

    send_status_notification(db, order, order.status)

    return order

@router.get("", response_model=List[OrderOut])
def list_orders(
    status: Optional[OrderStatus] = None,
    zone_id: Optional[int] = None,
    agent_id: Optional[int] = None,
    order_type: Optional[OrderType] = None,
    payment_type: Optional[PaymentType] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Order)

    if current_user.role == UserRole.CUSTOMER:
        query = query.filter(Order.customer_id == current_user.id)
    elif current_user.role == UserRole.AGENT:
        if current_user.agent_profile:
            query = query.filter(Order.assigned_agent_id == current_user.agent_profile.id)
        else:
            return []

    if status:
        query = query.filter(Order.status == status)
    if zone_id:
        query = query.filter(or_(Order.pickup_zone_id == zone_id, Order.drop_zone_id == zone_id))
    if agent_id and current_user.role == UserRole.ADMIN:
        query = query.filter(Order.assigned_agent_id == agent_id)
    if order_type:
        query = query.filter(Order.order_type == order_type)
    if payment_type:
        query = query.filter(Order.payment_type == payment_type)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Order.tracking_number.ilike(search_term),
                Order.pickup_name.ilike(search_term),
                Order.drop_name.ilike(search_term),
                Order.pickup_pincode.ilike(search_term),
                Order.drop_pincode.ilike(search_term),
            )
        )

    orders = query.order_by(desc(Order.created_at)).offset(skip).limit(limit).all()
    return orders

@router.get("/{id}", response_model=OrderOut)
def get_order_by_id(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    if current_user.role == UserRole.CUSTOMER and order.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied to this order.")
    if current_user.role == UserRole.AGENT:
        if not current_user.agent_profile or order.assigned_agent_id != current_user.agent_profile.id:
            raise HTTPException(status_code=403, detail="Access denied to this order.")

    return order

@router.post("/{id}/status", response_model=OrderOut)
def update_order_status(id: int, req: OrderStatusUpdateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    if current_user.role == UserRole.CUSTOMER:
        raise HTTPException(status_code=403, detail="Customers cannot directly change delivery status.")
    if current_user.role == UserRole.AGENT:
        if not current_user.agent_profile or order.assigned_agent_id != current_user.agent_profile.id:
            raise HTTPException(status_code=403, detail="You can only update orders assigned to you.")

    prev_status = order.status.value
    new_status = req.status

    order.status = new_status
    if req.failure_reason:
        order.failure_reason = req.failure_reason
    if req.notes:
        order.failure_notes = req.notes

    if new_status in (OrderStatus.DELIVERED, OrderStatus.CANCELLED, OrderStatus.FAILED):
        if order.assigned_agent:
            agent = order.assigned_agent
            if agent.current_active_orders > 0:
                agent.current_active_orders -= 1
            if agent.status == AgentStatus.BUSY and agent.current_active_orders < agent.max_capacity:
                agent.status = AgentStatus.AVAILABLE

    if new_status == OrderStatus.FAILED:
        order.assigned_agent_id = None

    actor_lat = req.current_lat or (order.assigned_agent.current_lat if order.assigned_agent else order.drop_lat)
    actor_lng = req.current_lng or (order.assigned_agent.current_lng if order.assigned_agent else order.drop_lng)

    history = OrderTrackingHistory(
        order_id=order.id,
        from_status=prev_status,
        to_status=new_status.value,
        actor_id=current_user.id,
        actor_name=current_user.name,
        actor_role=current_user.role.value,
        notes=req.notes or (f"Failure Reason: {req.failure_reason}" if req.failure_reason else f"Status marked as {new_status.value}."),
        location_lat=actor_lat,
        location_lng=actor_lng
    )
    db.add(history)
    db.commit()
    db.refresh(order)

    send_status_notification(db, order, new_status)
    return order

@router.post("/{id}/reschedule", response_model=OrderOut)
def reschedule_failed_order(id: int, req: OrderRescheduleRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    if current_user.role == UserRole.CUSTOMER and order.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied.")

    if order.status not in (OrderStatus.FAILED, OrderStatus.RESCHEDULED):
        raise HTTPException(status_code=400, detail=f"Only failed orders can be rescheduled. Current status is {order.status.value}.")

    prev_status = order.status.value
    order.rescheduled_date = req.rescheduled_date
    order.rescheduled_slot = req.rescheduled_slot
    order.attempt_count += 1
    order.status = OrderStatus.RESCHEDULED

    note = f"Delivery rescheduled for {req.rescheduled_date} ({req.rescheduled_slot}). Attempt #{order.attempt_count}. {req.notes or ''}"
    history = OrderTrackingHistory(
        order_id=order.id,
        from_status=prev_status,
        to_status=OrderStatus.RESCHEDULED.value,
        actor_id=current_user.id,
        actor_name=current_user.name,
        actor_role=current_user.role.value,
        notes=note.strip(),
        location_lat=order.drop_lat,
        location_lng=order.drop_lng
    )
    db.add(history)
    db.commit()

    best_agent, dist, strategy = find_nearest_agent_for_order(db=db, pickup_lat=order.pickup_lat, pickup_lng=order.pickup_lng, pickup_zone_id=order.pickup_zone_id)
    if best_agent:
        assign_agent_to_order(
            db=db,
            order=order,
            agent=best_agent,
            actor_id=current_user.id,
            actor_name=current_user.name,
            actor_role=current_user.role.value,
            assignment_method=f"Reschedule Auto-Assign ({dist} km)"
        )

    db.refresh(order)
    send_status_notification(db, order, OrderStatus.RESCHEDULED)
    return order

@router.post("/{id}/assign", response_model=OrderOut)
def manual_assign_agent(id: int, req: OrderAssignRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin role required.")

    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    agent = db.query(AgentProfile).filter(AgentProfile.id == req.agent_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found.")

    assign_agent_to_order(
        db=db,
        order=order,
        agent=agent,
        actor_id=current_user.id,
        actor_name=current_user.name,
        actor_role=current_user.role.value,
        assignment_method="Manual Admin Assignment"
    )

    send_status_notification(db, order, OrderStatus.ASSIGNED)
    return order

@router.post("/{id}/auto-assign", response_model=OrderOut)
def trigger_auto_assignment(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin role required.")

    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    best_agent, dist, strategy = find_nearest_agent_for_order(
        db=db,
        pickup_lat=order.pickup_lat,
        pickup_lng=order.pickup_lng,
        pickup_zone_id=order.pickup_zone_id
    )

    if not best_agent:
        raise HTTPException(status_code=400, detail="No available delivery agents found online with capacity.")

    assign_agent_to_order(
        db=db,
        order=order,
        agent=best_agent,
        actor_id=current_user.id,
        actor_name=current_user.name,
        actor_role=current_user.role.value,
        assignment_method=f"Auto-Assignment ({dist} km, {strategy})"
    )

    send_status_notification(db, order, OrderStatus.ASSIGNED)
    return order