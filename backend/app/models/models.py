import enum
from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, Enum
)
from sqlalchemy.orm import relationship
from app.core.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class UserRole(str, enum.Enum):
    CUSTOMER = "CUSTOMER"
    AGENT = "AGENT"
    ADMIN = "ADMIN"

class AgentStatus(str, enum.Enum):
    AVAILABLE = "AVAILABLE"
    BUSY = "BUSY"
    OFFLINE = "OFFLINE"

class OrderType(str, enum.Enum):
    B2B = "B2B"
    B2C = "B2C"

class PaymentType(str, enum.Enum):
    PREPAID = "PREPAID"
    COD = "COD"

class OrderStatus(str, enum.Enum):
    CREATED = "CREATED"
    ASSIGNED = "ASSIGNED"
    PICKED_UP = "PICKED_UP"
    IN_TRANSIT = "IN_TRANSIT"
    OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY"
    DELIVERED = "DELIVERED"
    FAILED = "FAILED"
    RESCHEDULED = "RESCHEDULED"
    CANCELLED = "CANCELLED"

class NotificationChannel(str, enum.Enum):
    EMAIL = "EMAIL"
    SMS = "SMS"
    IN_APP = "IN_APP"

class NotificationStatus(str, enum.Enum):
    SENT = "SENT"
    FAILED = "FAILED"
    SIMULATED = "SIMULATED"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.CUSTOMER, nullable=False, index=True)
    phone = Column(String(30), nullable=True)
    company_name = Column(String(150), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    agent_profile = relationship("AgentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="customer", foreign_keys="Order.customer_id")


class Zone(Base):
    __tablename__ = "zones"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    code = Column(String(50), unique=True, index=True, nullable=False)
    description = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    areas = relationship("ZoneArea", back_populates="zone", cascade="all, delete-orphan")
    agents = relationship("AgentProfile", back_populates="zone")
    pickup_orders = relationship("Order", back_populates="pickup_zone", foreign_keys="Order.pickup_zone_id")
    drop_orders = relationship("Order", back_populates="drop_zone", foreign_keys="Order.drop_zone_id")


class ZoneArea(Base):
    __tablename__ = "zone_areas"

    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id", ondelete="CASCADE"), nullable=False, index=True)
    pincode = Column(String(20), unique=True, index=True, nullable=False)
    area_name = Column(String(150), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    center_lat = Column(Float, nullable=False, default=28.6139)
    center_lng = Column(Float, nullable=False, default=77.2090)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    zone = relationship("Zone", back_populates="areas")


class AgentProfile(Base):
    __tablename__ = "agent_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    zone_id = Column(Integer, ForeignKey("zones.id", ondelete="SET NULL"), nullable=True)
    vehicle_type = Column(String(50), default="Bike")
    current_lat = Column(Float, nullable=True, default=28.6139)
    current_lng = Column(Float, nullable=True, default=77.2090)
    status = Column(Enum(AgentStatus), default=AgentStatus.AVAILABLE, nullable=False, index=True)
    max_capacity = Column(Integer, default=5, nullable=False)
    current_active_orders = Column(Integer, default=0, nullable=False)
    last_active_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="agent_profile")
    zone = relationship("Zone", back_populates="agents")
    assigned_orders = relationship("Order", back_populates="assigned_agent")


class RateCard(Base):
    __tablename__ = "rate_cards"

    id = Column(Integer, primary_key=True, index=True)
    order_type = Column(Enum(OrderType), nullable=False, index=True)
    is_intra_zone = Column(Boolean, nullable=False, index=True)
    base_weight_kg = Column(Float, default=1.0, nullable=False)
    base_rate = Column(Float, nullable=False)
    additional_per_kg_rate = Column(Float, nullable=False)
    volumetric_divisor = Column(Float, default=5000.0, nullable=False)
    description = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class CODSurcharge(Base):
    __tablename__ = "cod_surcharges"

    id = Column(Integer, primary_key=True, index=True)
    order_type = Column(Enum(OrderType), unique=True, nullable=False, index=True)
    flat_surcharge = Column(Float, default=40.0, nullable=False)
    percentage_surcharge = Column(Float, default=0.0, nullable=False)
    min_cod_fee = Column(Float, default=40.0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    tracking_number = Column(String(50), unique=True, index=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    assigned_agent_id = Column(Integer, ForeignKey("agent_profiles.id", ondelete="SET NULL"), nullable=True, index=True)
    order_type = Column(Enum(OrderType), nullable=False, index=True)
    payment_type = Column(Enum(PaymentType), nullable=False, index=True)

    pickup_name = Column(String(120), nullable=False)
    pickup_phone = Column(String(30), nullable=False)
    pickup_address = Column(Text, nullable=False)
    pickup_pincode = Column(String(20), nullable=False, index=True)
    pickup_zone_id = Column(Integer, ForeignKey("zones.id", ondelete="SET NULL"), nullable=True)
    pickup_lat = Column(Float, nullable=False)
    pickup_lng = Column(Float, nullable=False)

    drop_name = Column(String(120), nullable=False)
    drop_phone = Column(String(30), nullable=False)
    drop_address = Column(Text, nullable=False)
    drop_pincode = Column(String(20), nullable=False, index=True)
    drop_zone_id = Column(Integer, ForeignKey("zones.id", ondelete="SET NULL"), nullable=True)
    drop_lat = Column(Float, nullable=False)
    drop_lng = Column(Float, nullable=False)

    length_cm = Column(Float, nullable=False)
    width_cm = Column(Float, nullable=False)
    height_cm = Column(Float, nullable=False)
    actual_weight_kg = Column(Float, nullable=False)
    volumetric_weight_kg = Column(Float, nullable=False)
    chargeable_weight_kg = Column(Float, nullable=False)

    is_intra_zone = Column(Boolean, default=True, nullable=False)
    base_shipping_charge = Column(Float, nullable=False)
    weight_surcharge = Column(Float, default=0.0, nullable=False)
    cod_surcharge = Column(Float, default=0.0, nullable=False)
    total_amount = Column(Float, nullable=False)

    status = Column(Enum(OrderStatus), default=OrderStatus.CREATED, nullable=False, index=True)
    failure_reason = Column(String(255), nullable=True)
    failure_notes = Column(Text, nullable=True)
    rescheduled_date = Column(String(50), nullable=True)
    rescheduled_slot = Column(String(50), nullable=True)
    attempt_count = Column(Integer, default=1, nullable=False)

    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    customer = relationship("User", back_populates="orders", foreign_keys=[customer_id])
    assigned_agent = relationship("AgentProfile", back_populates="assigned_orders")
    pickup_zone = relationship("Zone", foreign_keys=[pickup_zone_id], back_populates="pickup_orders")
    drop_zone = relationship("Zone", foreign_keys=[drop_zone_id], back_populates="drop_orders")
    tracking_history = relationship("OrderTrackingHistory", back_populates="order", cascade="all, delete-orphan", order_by="OrderTrackingHistory.timestamp.asc()")
    notifications = relationship("NotificationLog", back_populates="order", cascade="all, delete-orphan")


class OrderTrackingHistory(Base):
    __tablename__ = "order_tracking_history"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True)
    from_status = Column(String(50), nullable=True)
    to_status = Column(String(50), nullable=False)
    actor_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    actor_name = Column(String(120), nullable=False)
    actor_role = Column(String(50), nullable=False)
    notes = Column(Text, nullable=True)
    location_lat = Column(Float, nullable=True)
    location_lng = Column(Float, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    order = relationship("Order", back_populates="tracking_history")


class NotificationLog(Base):
    __tablename__ = "notification_logs"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=True, index=True)
    recipient_email = Column(String(255), nullable=False)
    recipient_phone = Column(String(30), nullable=True)
    channel = Column(Enum(NotificationChannel), default=NotificationChannel.EMAIL, nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(Enum(NotificationStatus), default=NotificationStatus.SENT, nullable=False)
    error_detail = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    order = relationship("Order", back_populates="notifications")