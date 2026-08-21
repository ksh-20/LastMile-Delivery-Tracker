import math
from typing import Tuple, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.models import Zone, ZoneArea, RateCard, CODSurcharge, OrderType, PaymentType

def detect_zone_by_pincode(db: Session, pincode: str) -> Optional[Zone]:
    clean_pin = pincode.strip()
    area = db.query(ZoneArea).filter(ZoneArea.pincode == clean_pin).first()
    if area and area.zone:
        return area.zone
    
    active_zone = db.query(Zone).filter(Zone.is_active == True).first()
    return active_zone

def get_pincode_coordinates(db: Session, pincode: str) -> Tuple[float, float]:
    clean_pin = pincode.strip()
    area = db.query(ZoneArea).filter(ZoneArea.pincode == clean_pin).first()
    if area:
        return area.center_lat, area.center_lng
    return 28.6139, 77.2090

def calculate_order_price(
    db: Session,
    pickup_pincode: str,
    drop_pincode: str,
    length_cm: float,
    width_cm: float,
    height_cm: float,
    actual_weight_kg: float,
    order_type: OrderType = OrderType.B2C,
    payment_type: PaymentType = PaymentType.PREPAID
) -> Dict[str, Any]:

    pickup_zone = detect_zone_by_pincode(db, pickup_pincode)
    drop_zone = detect_zone_by_pincode(db, drop_pincode)

    pickup_zone_id = pickup_zone.id if pickup_zone else None
    drop_zone_id = drop_zone.id if drop_zone else None
    pickup_zone_name = pickup_zone.name if pickup_zone else "General Zone"
    drop_zone_name = drop_zone.name if drop_zone else "General Zone"

    is_intra_zone = (pickup_zone_id == drop_zone_id) and (pickup_zone_id is not None)

    rate_card = db.query(RateCard).filter(
        RateCard.order_type == order_type,
        RateCard.is_intra_zone == is_intra_zone,
        RateCard.is_active == True
    ).first()

    divisor = rate_card.volumetric_divisor if rate_card else 5000.0
    base_weight_kg = rate_card.base_weight_kg if rate_card else (1.0 if order_type == OrderType.B2C else 5.0)
    base_rate = rate_card.base_rate if rate_card else (50.0 if is_intra_zone else 90.0)
    add_per_kg_rate = rate_card.additional_per_kg_rate if rate_card else (30.0 if is_intra_zone else 50.0)

    volumetric_weight = round((length_cm * width_cm * height_cm) / divisor, 2)
    chargeable_weight = round(max(actual_weight_kg, volumetric_weight), 2)

    base_shipping_charge = round(base_rate, 2)
    weight_surcharge = 0.0

    if chargeable_weight > base_weight_kg:
        extra_weight = chargeable_weight - base_weight_kg
        extra_units = math.ceil(extra_weight)
        weight_surcharge = round(extra_units * add_per_kg_rate, 2)

    subtotal_shipping = base_shipping_charge + weight_surcharge

    cod_surcharge = 0.0
    if payment_type == PaymentType.COD:
        cod_config = db.query(CODSurcharge).filter(
            CODSurcharge.order_type == order_type,
            CODSurcharge.is_active == True
        ).first()

        if cod_config:
            pct_fee = (subtotal_shipping * cod_config.percentage_surcharge) / 100.0
            calc_fee = cod_config.flat_surcharge + pct_fee
            cod_surcharge = round(max(calc_fee, cod_config.min_cod_fee), 2)
        else:
            cod_surcharge = 40.0 if order_type == OrderType.B2C else 100.0

    total_amount = round(subtotal_shipping + cod_surcharge, 2)

    card_desc = f"{order_type.value} {'Intra-Zone' if is_intra_zone else 'Inter-Zone'} (Base {base_weight_kg}kg @ Rs.{base_rate}, +Rs.{add_per_kg_rate}/kg)"

    return {
        "pickup_zone_id": pickup_zone_id,
        "pickup_zone_name": pickup_zone_name,
        "drop_zone_id": drop_zone_id,
        "drop_zone_name": drop_zone_name,
        "is_intra_zone": is_intra_zone,
        "volumetric_weight_kg": volumetric_weight,
        "actual_weight_kg": actual_weight_kg,
        "chargeable_weight_kg": chargeable_weight,
        "base_shipping_charge": base_shipping_charge,
        "weight_surcharge": weight_surcharge,
        "cod_surcharge": cod_surcharge,
        "total_amount": total_amount,
        "volumetric_formula": f"({length_cm} × {width_cm} × {height_cm}) / {int(divisor)} = {volumetric_weight} kg",
        "rate_card_summary": card_desc
    }