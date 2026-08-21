import math
from typing import Optional, Tuple, Dict, Any, List
from sqlalchemy.orm import Session
from app.models.models import AgentProfile, AgentStatus, Order, OrderStatus, OrderTrackingHistory

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0  # Earth's radius in km

    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (math.sin(d_lat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def find_nearest_agent_for_order(db: Session, pickup_lat: float, pickup_lng: float, pickup_zone_id: Optional[int]) -> Tuple[Optional[AgentProfile], Optional[float], str]:
    zone_agents = []
    if pickup_zone_id is not None:
        zone_agents = db.query(AgentProfile).filter(AgentProfile.zone_id == pickup_zone_id, AgentProfile.status == AgentStatus.AVAILABLE, AgentProfile.current_active_orders < AgentProfile.max_capacity).all()

    candidates: List[Tuple[AgentProfile, float]] = []
    strategy_used = "Intra-Zone Distance Match"

    if zone_agents:
        for agent in zone_agents:
            agent_lat = agent.current_lat if agent.current_lat is not None else pickup_lat
            agent_lng = agent.current_lng if agent.current_lng is not None else pickup_lng
            dist = haversine_distance(agent_lat, agent_lng, pickup_lat, pickup_lng)
            candidates.append((agent, dist))
    else:
        fallback_agents = db.query(AgentProfile).filter(AgentProfile.status == AgentStatus.AVAILABLE, AgentProfile.current_active_orders < AgentProfile.max_capacity).all()

        if fallback_agents:
            strategy_used = "Cross-Zone Proximity Match (Zone Overflow Fallback)"
            for agent in fallback_agents:
                agent_lat = agent.current_lat if agent.current_lat is not None else pickup_lat
                agent_lng = agent.current_lng if agent.current_lng is not None else pickup_lng
                dist = haversine_distance(agent_lat, agent_lng, pickup_lat, pickup_lng)
                candidates.append((agent, dist))

    if not candidates:
        return None, None, "No available agents online"

    candidates.sort(key=lambda x: x[1])
    best_agent, shortest_distance = candidates[0]
    return best_agent, shortest_distance, strategy_used

def assign_agent_to_order(
    db: Session,
    order: Order,
    agent: AgentProfile,
    actor_id: Optional[int],
    actor_name: str,
    actor_role: str,
    assignment_method: str = "AUTO"
) -> bool:
    previous_status = order.status.value if order.status else None
    
    if order.assigned_agent_id and order.assigned_agent_id != agent.id:
        prev_agent = db.query(AgentProfile).filter(AgentProfile.id == order.assigned_agent_id).first()
        if prev_agent and prev_agent.current_active_orders > 0:
            prev_agent.current_active_orders -= 1

    order.assigned_agent_id = agent.id
    order.status = OrderStatus.ASSIGNED
    agent.current_active_orders += 1
    
    if agent.current_active_orders >= agent.max_capacity:
        agent.status = AgentStatus.BUSY

    audit_note = f"Order assigned to Agent #{agent.id} ({agent.user.name if agent.user else 'Agent'}) via {assignment_method} Dispatch."
    history = OrderTrackingHistory(
        order_id=order.id,
        from_status=previous_status,
        to_status=OrderStatus.ASSIGNED.value,
        actor_id=actor_id,
        actor_name=actor_name,
        actor_role=actor_role,
        notes=audit_note,
        location_lat=agent.current_lat,
        location_lng=agent.current_lng
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return True