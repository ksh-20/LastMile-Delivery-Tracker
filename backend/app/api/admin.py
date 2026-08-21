from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.api.auth import require_admin
from app.models.models import (
    User, UserRole, AgentProfile, AgentStatus, Zone, ZoneArea,
    RateCard, CODSurcharge, Order, OrderStatus, OrderType, PaymentType,
    NotificationLog
)
from app.schemas.schemas import (
    AdminKPIsOut, ZoneCreate, ZoneUpdate, ZoneOut, ZoneWithAreasOut,
    ZoneAreaCreate, ZoneAreaUpdate, ZoneAreaOut,
    RateCardCreate, RateCardUpdate, RateCardOut,
    CODSurchargeCreate, CODSurchargeUpdate, CODSurchargeOut,
    NotificationLogOut
)

router = APIRouter(prefix="/admin", tags=["Admin Operations"], dependencies=[Depends(require_admin)])

# Executive KPIs
@router.get("/kpis", response_model=AdminKPIsOut)
def get_admin_kpis(db: Session = Depends(get_db)):
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_revenue = db.query(func.sum(Order.total_amount)).filter(Order.status == OrderStatus.DELIVERED).scalar() or 0.0
    active_deliveries = db.query(func.count(Order.id)).filter(
        Order.status.in_([OrderStatus.CREATED, OrderStatus.ASSIGNED, OrderStatus.PICKED_UP, OrderStatus.IN_TRANSIT, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.RESCHEDULED])
    ).scalar() or 0
    delivered_orders = db.query(func.count(Order.id)).filter(Order.status == OrderStatus.DELIVERED).scalar() or 0
    failed_deliveries = db.query(func.count(Order.id)).filter(Order.status == OrderStatus.FAILED).scalar() or 0
    rescheduled_orders = db.query(func.count(Order.id)).filter(Order.status == OrderStatus.RESCHEDULED).scalar() or 0

    success_rate = (delivered_orders / (delivered_orders + failed_deliveries) * 100.0) if (delivered_orders + failed_deliveries) > 0 else 100.0

    total_agents = db.query(func.count(AgentProfile.id)).scalar() or 0
    available_agents = db.query(func.count(AgentProfile.id)).filter(AgentProfile.status == AgentStatus.AVAILABLE).scalar() or 0
    total_customers = db.query(func.count(User.id)).filter(User.role == UserRole.CUSTOMER).scalar() or 0

    b2b_count = db.query(func.count(Order.id)).filter(Order.order_type == OrderType.B2B).scalar() or 0
    b2c_count = db.query(func.count(Order.id)).filter(Order.order_type == OrderType.B2C).scalar() or 0
    
    status_counts = {}
    for st in OrderStatus:
        cnt = db.query(func.count(Order.id)).filter(Order.status == st).scalar() or 0
        status_counts[st.value] = cnt

    return AdminKPIsOut(
        total_orders=total_orders,
        total_revenue=round(float(total_revenue), 2),
        active_deliveries=active_deliveries,
        delivered_orders=delivered_orders,
        failed_deliveries=failed_deliveries,
        rescheduled_orders=rescheduled_orders,
        success_rate_percentage=round(float(success_rate), 1),
        total_agents=total_agents,
        available_agents=available_agents,
        total_customers=total_customers,
        orders_by_type={"B2B": b2b_count, "B2C": b2c_count},
        orders_by_status=status_counts
    )


# Zones CRUD Operations
@router.get("/zones", response_model=List[ZoneWithAreasOut])
def list_zones(db: Session = Depends(get_db)):
    zones = db.query(Zone).all()
    results = []
    for z in zones:
        out = ZoneWithAreasOut.model_validate(z)
        out.areas_count = len(z.areas)
        out.agents_count = len(z.agents)
        results.append(out)
    return results

@router.post("/zones", response_model=ZoneOut, status_code=status.HTTP_201_CREATED)
def create_zone(req: ZoneCreate, db: Session = Depends(get_db)):
    existing = db.query(Zone).filter(Zone.code == req.code.strip().upper()).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Zone code '{req.code}' already exists.")
    
    zone = Zone(
        name=req.name.strip(),
        code=req.code.strip().upper(),
        description=req.description,
        is_active=req.is_active
    )
    db.add(zone)
    db.commit()
    db.refresh(zone)
    return zone

@router.put("/zones/{id}", response_model=ZoneOut)
def update_zone(id: int, req: ZoneUpdate, db: Session = Depends(get_db)):
    zone = db.query(Zone).filter(Zone.id == id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found.")
    
    if req.name is not None:
        zone.name = req.name.strip()
    if req.code is not None:
        zone.code = req.code.strip().upper()
    if req.description is not None:
        zone.description = req.description
    if req.is_active is not None:
        zone.is_active = req.is_active

    db.commit()
    db.refresh(zone)
    return zone

@router.delete("/zones/{id}")
def delete_zone(id: int, db: Session = Depends(get_db)):
    zone = db.query(Zone).filter(Zone.id == id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found.")
    db.delete(zone)
    db.commit()
    return {"message": f"Zone '{zone.name}' deleted successfully."}


# Areas / Pincodes CRUD Operations
@router.get("/areas", response_model=List[ZoneAreaOut])
def list_areas(zone_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(ZoneArea)
    if zone_id:
        q = q.filter(ZoneArea.zone_id == zone_id)
    return q.order_by(ZoneArea.pincode.asc()).all()

@router.post("/areas", response_model=ZoneAreaOut, status_code=status.HTTP_201_CREATED)
def create_area(req: ZoneAreaCreate, db: Session = Depends(get_db)):
    existing = db.query(ZoneArea).filter(ZoneArea.pincode == req.pincode.strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Pincode '{req.pincode}' is already mapped to {existing.area_name}.")

    area = ZoneArea(
        zone_id=req.zone_id,
        pincode=req.pincode.strip(),
        area_name=req.area_name.strip(),
        city=req.city.strip(),
        state=req.state.strip(),
        center_lat=req.center_lat,
        center_lng=req.center_lng
    )
    db.add(area)
    db.commit()
    db.refresh(area)
    return area

@router.put("/areas/{id}", response_model=ZoneAreaOut)
def update_area(id: int, req: ZoneAreaUpdate, db: Session = Depends(get_db)):
    area = db.query(ZoneArea).filter(ZoneArea.id == id).first()
    if not area:
        raise HTTPException(status_code=404, detail="Area not found.")

    if req.area_name is not None:
        area.area_name = req.area_name.strip()
    if req.city is not None:
        area.city = req.city.strip()
    if req.state is not None:
        area.state = req.state.strip()
    if req.center_lat is not None:
        area.center_lat = req.center_lat
    if req.center_lng is not None:
        area.center_lng = req.center_lng
    if req.zone_id is not None:
        area.zone_id = req.zone_id

    db.commit()
    db.refresh(area)
    return area

@router.delete("/areas/{id}")
def delete_area(id: int, db: Session = Depends(get_db)):
    area = db.query(ZoneArea).filter(ZoneArea.id == id).first()
    if not area:
        raise HTTPException(status_code=404, detail="Area not found.")
    db.delete(area)
    db.commit()
    return {"message": f"Area '{area.area_name}' removed."}


# Rate Cards CRUD Operations
@router.get("/rate-cards", response_model=List[RateCardOut])
def list_rate_cards(db: Session = Depends(get_db)):
    return db.query(RateCard).all()

@router.post("/rate-cards", response_model=RateCardOut, status_code=status.HTTP_201_CREATED)
def create_rate_card(req: RateCardCreate, db: Session = Depends(get_db)):
    card = RateCard(
        order_type=req.order_type,
        is_intra_zone=req.is_intra_zone,
        base_weight_kg=req.base_weight_kg,
        base_rate=req.base_rate,
        additional_per_kg_rate=req.additional_per_kg_rate,
        volumetric_divisor=req.volumetric_divisor,
        description=req.description,
        is_active=req.is_active
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    return card

@router.put("/rate-cards/{id}", response_model=RateCardOut)
def update_rate_card(id: int, req: RateCardUpdate, db: Session = Depends(get_db)):
    card = db.query(RateCard).filter(RateCard.id == id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Rate card not found.")

    if req.base_weight_kg is not None:
        card.base_weight_kg = req.base_weight_kg
    if req.base_rate is not None:
        card.base_rate = req.base_rate
    if req.additional_per_kg_rate is not None:
        card.additional_per_kg_rate = req.additional_per_kg_rate
    if req.volumetric_divisor is not None:
        card.volumetric_divisor = req.volumetric_divisor
    if req.description is not None:
        card.description = req.description
    if req.is_active is not None:
        card.is_active = req.is_active

    db.commit()
    db.refresh(card)
    return card

@router.delete("/rate-cards/{id}")
def delete_rate_card(id: int, db: Session = Depends(get_db)):
    card = db.query(RateCard).filter(RateCard.id == id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Rate card not found.")
    db.delete(card)
    db.commit()
    return {"message": "Rate card removed."}


# COD Surcharges CRUD Operations
@router.get("/cod-surcharges", response_model=List[CODSurchargeOut])
def list_cod_surcharges(db: Session = Depends(get_db)):
    return db.query(CODSurcharge).all()

@router.put("/cod-surcharges/{order_type}", response_model=CODSurchargeOut)
def update_cod_surcharge(order_type: OrderType, req: CODSurchargeUpdate, db: Session = Depends(get_db)):
    surcharge = db.query(CODSurcharge).filter(CODSurcharge.order_type == order_type).first()
    if not surcharge:
        surcharge = CODSurcharge(
            order_type=order_type,
            flat_surcharge=req.flat_surcharge or 40.0,
            percentage_surcharge=req.percentage_surcharge or 0.0,
            min_cod_fee=req.min_cod_fee or 40.0,
            is_active=req.is_active if req.is_active is not None else True
        )
        db.add(surcharge)
    else:
        if req.flat_surcharge is not None:
            surcharge.flat_surcharge = req.flat_surcharge
        if req.percentage_surcharge is not None:
            surcharge.percentage_surcharge = req.percentage_surcharge
        if req.min_cod_fee is not None:
            surcharge.min_cod_fee = req.min_cod_fee
        if req.is_active is not None:
            surcharge.is_active = req.is_active

    db.commit()
    db.refresh(surcharge)
    return surcharge


# Notification Logs
@router.get("/notifications", response_model=List[NotificationLogOut])
def list_notifications(limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db)):
    return db.query(NotificationLog).order_by(NotificationLog.created_at.desc()).limit(limit).all()