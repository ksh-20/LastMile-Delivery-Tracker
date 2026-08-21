from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any
from datetime import datetime
from app.models.models import (
    UserRole, AgentStatus, OrderType, PaymentType, OrderStatus,
    NotificationChannel, NotificationStatus
)

# Auth Schemas
class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: UserRole = UserRole.CUSTOMER
    phone: Optional[str] = None
    company_name: Optional[str] = None

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    phone: Optional[str] = None
    company_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Zone & Area Schemas
class ZoneAreaBase(BaseModel):
    pincode: str
    area_name: str
    city: str
    state: str
    center_lat: float
    center_lng: float

class ZoneAreaCreate(ZoneAreaBase):
    zone_id: int

class ZoneAreaUpdate(BaseModel):
    area_name: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    center_lat: Optional[float] = None
    center_lng: Optional[float] = None
    zone_id: Optional[int] = None

class ZoneAreaOut(ZoneAreaBase):
    id: int
    zone_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ZoneBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    is_active: bool = True

class ZoneCreate(ZoneBase):
    pass

class ZoneUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class ZoneOut(ZoneBase):
    id: int
    created_at: datetime
    areas_count: Optional[int] = 0
    agents_count: Optional[int] = 0

    class Config:
        from_attributes = True

class ZoneWithAreasOut(ZoneOut):
    areas: List[ZoneAreaOut] = []


# Rate Card & COD Surcharge Schemas
class RateCardBase(BaseModel):
    order_type: OrderType
    is_intra_zone: bool
    base_weight_kg: float = Field(..., gt=0)
    base_rate: float = Field(..., ge=0)
    additional_per_kg_rate: float = Field(..., ge=0)
    volumetric_divisor: float = Field(5000.0, gt=0)
    description: Optional[str] = None
    is_active: bool = True

class RateCardCreate(RateCardBase):
    pass

class RateCardUpdate(BaseModel):
    base_weight_kg: Optional[float] = None
    base_rate: Optional[float] = None
    additional_per_kg_rate: Optional[float] = None
    volumetric_divisor: Optional[float] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class RateCardOut(RateCardBase):
    id: int
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CODSurchargeBase(BaseModel):
    order_type: OrderType
    flat_surcharge: float = Field(40.0, ge=0)
    percentage_surcharge: float = Field(0.0, ge=0)
    min_cod_fee: float = Field(40.0, ge=0)
    is_active: bool = True

class CODSurchargeCreate(CODSurchargeBase):
    pass

class CODSurchargeUpdate(BaseModel):
    flat_surcharge: Optional[float] = None
    percentage_surcharge: Optional[float] = None
    min_cod_fee: Optional[float] = None
    is_active: Optional[bool] = None

class CODSurchargeOut(CODSurchargeBase):
    id: int
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Pricing Calculation Quote
class QuoteRequest(BaseModel):
    pickup_pincode: str
    drop_pincode: str
    length_cm: float = Field(..., gt=0)
    width_cm: float = Field(..., gt=0)
    height_cm: float = Field(..., gt=0)
    actual_weight_kg: float = Field(..., gt=0)
    order_type: OrderType = OrderType.B2C
    payment_type: PaymentType = PaymentType.PREPAID

class QuoteResponse(BaseModel):
    pickup_zone_id: Optional[int] = None
    pickup_zone_name: Optional[str] = None
    drop_zone_id: Optional[int] = None
    drop_zone_name: Optional[str] = None
    is_intra_zone: bool
    volumetric_weight_kg: float
    actual_weight_kg: float
    chargeable_weight_kg: float
    base_shipping_charge: float
    weight_surcharge: float
    cod_surcharge: float
    total_amount: float
    volumetric_formula: str
    rate_card_summary: str


# Agent Profile Schemas
class AgentProfileOut(BaseModel):
    id: int
    user_id: int
    user: Optional[UserOut] = None
    zone_id: Optional[int] = None
    zone_name: Optional[str] = None
    vehicle_type: str
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    status: AgentStatus
    max_capacity: int
    current_active_orders: int
    last_active_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class AgentLocationUpdateRequest(BaseModel):
    current_lat: float
    current_lng: float
    status: Optional[AgentStatus] = None

class AgentStatusUpdateRequest(BaseModel):
    status: AgentStatus


# Order Schemas
class OrderCreateRequest(BaseModel):
    customer_id: Optional[int] = None
    order_type: OrderType = OrderType.B2C
    payment_type: PaymentType = PaymentType.PREPAID

    pickup_name: str
    pickup_phone: str
    pickup_address: str
    pickup_pincode: str
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None

    drop_name: str
    drop_phone: str
    drop_address: str
    drop_pincode: str
    drop_lat: Optional[float] = None
    drop_lng: Optional[float] = None

    length_cm: float = Field(..., gt=0)
    width_cm: float = Field(..., gt=0)
    height_cm: float = Field(..., gt=0)
    actual_weight_kg: float = Field(..., gt=0)

class OrderStatusUpdateRequest(BaseModel):
    status: OrderStatus
    notes: Optional[str] = None
    failure_reason: Optional[str] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None

class OrderRescheduleRequest(BaseModel):
    rescheduled_date: str
    rescheduled_slot: str
    notes: Optional[str] = None

class OrderAssignRequest(BaseModel):
    agent_id: int

class OrderTrackingHistoryOut(BaseModel):
    id: int
    order_id: int
    from_status: Optional[str] = None
    to_status: str
    actor_id: Optional[int] = None
    actor_name: str
    actor_role: str
    notes: Optional[str] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    timestamp: datetime

    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    tracking_number: str
    customer_id: int
    customer: Optional[UserOut] = None
    assigned_agent_id: Optional[int] = None
    assigned_agent: Optional[AgentProfileOut] = None
    order_type: OrderType
    payment_type: PaymentType

    pickup_name: str
    pickup_phone: str
    pickup_address: str
    pickup_pincode: str
    pickup_zone_id: Optional[int] = None
    pickup_lat: float
    pickup_lng: float

    drop_name: str
    drop_phone: str
    drop_address: str
    drop_pincode: str
    drop_zone_id: Optional[int] = None
    drop_lat: float
    drop_lng: float

    length_cm: float
    width_cm: float
    height_cm: float
    actual_weight_kg: float
    volumetric_weight_kg: float
    chargeable_weight_kg: float

    is_intra_zone: bool
    base_shipping_charge: float
    weight_surcharge: float
    cod_surcharge: float
    total_amount: float

    status: OrderStatus
    failure_reason: Optional[str] = None
    failure_notes: Optional[str] = None
    rescheduled_date: Optional[str] = None
    rescheduled_slot: Optional[str] = None
    attempt_count: int

    created_at: datetime
    updated_at: Optional[datetime] = None
    tracking_history: List[OrderTrackingHistoryOut] = []

    class Config:
        from_attributes = True

class NotificationLogOut(BaseModel):
    id: int
    order_id: Optional[int] = None
    recipient_email: str
    recipient_phone: Optional[str] = None
    channel: NotificationChannel
    title: str
    message: str
    status: NotificationStatus
    error_detail: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Admin KPI Schemas
class AdminKPIsOut(BaseModel):
    total_orders: int
    total_revenue: float
    active_deliveries: int
    delivered_orders: int
    failed_deliveries: int
    rescheduled_orders: int
    success_rate_percentage: float
    total_agents: int
    available_agents: int
    total_customers: int
    orders_by_type: dict
    orders_by_status: dict