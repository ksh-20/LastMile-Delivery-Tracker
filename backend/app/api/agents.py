from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.auth import get_current_user, require_agent, require_admin
from app.models.models import User, UserRole, AgentProfile, AgentStatus, Order, OrderStatus
from app.schemas.schemas import AgentProfileOut, AgentLocationUpdateRequest, AgentStatusUpdateRequest, OrderOut

router = APIRouter(prefix="/agents", tags=["Delivery Agents"])

@router.get("/me", response_model=AgentProfileOut)
def get_my_agent_profile(current_user: User = Depends(require_agent), db: Session = Depends(get_db)):
    profile = current_user.agent_profile
    if not profile:
        raise HTTPException(status_code=404, detail="Agent profile not registered for this user.")
    
    profile_out = AgentProfileOut.model_validate(profile)
    profile_out.zone_name = profile.zone.name if profile.zone else "Unassigned"
    return profile_out

@router.post("/me/location", response_model=AgentProfileOut)
def update_agent_location(req: AgentLocationUpdateRequest, current_user: User = Depends(require_agent), db: Session = Depends(get_db)):
    profile = current_user.agent_profile
    if not profile:
        raise HTTPException(status_code=404, detail="Agent profile not found.")

    profile.current_lat = req.current_lat
    profile.current_lng = req.current_lng
    profile.last_active_at = datetime.now(timezone.utc)
    
    if req.status:
        profile.status = req.status

    db.commit()
    db.refresh(profile)
    
    profile_out = AgentProfileOut.model_validate(profile)
    profile_out.zone_name = profile.zone.name if profile.zone else "Unassigned"
    return profile_out

@router.post("/me/status", response_model=AgentProfileOut)
def toggle_agent_status(req: AgentStatusUpdateRequest, current_user: User = Depends(require_agent),db: Session = Depends(get_db)):
    profile = current_user.agent_profile
    if not profile:
        raise HTTPException(status_code=404, detail="Agent profile not found.")

    profile.status = req.status
    profile.last_active_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(profile)

    profile_out = AgentProfileOut.model_validate(profile)
    profile_out.zone_name = profile.zone.name if profile.zone else "Unassigned"
    return profile_out

@router.get("/me/deliveries", response_model=List[OrderOut])
def get_my_active_deliveries(current_user: User = Depends(require_agent), db: Session = Depends(get_db)):
    profile = current_user.agent_profile
    if not profile:
        return []

    active_statuses = [
        OrderStatus.ASSIGNED,
        OrderStatus.PICKED_UP,
        OrderStatus.IN_TRANSIT,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.RESCHEDULED
    ]

    orders = db.query(Order).filter(Order.assigned_agent_id == profile.id, Order.status.in_(active_statuses)).order_by(Order.created_at.desc()).all()

    return orders

@router.get("/all", response_model=List[AgentProfileOut])
def get_all_agents_admin(current_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    agents = db.query(AgentProfile).all()
    results = []
    for a in agents:
        out = AgentProfileOut.model_validate(a)
        out.zone_name = a.zone.name if a.zone else "Unassigned"
        results.append(out)
    return results