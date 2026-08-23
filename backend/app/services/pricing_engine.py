import math
from typing import Tuple, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.models import Zone, ZoneArea, RateCard, CODSurcharge, OrderType, PaymentType

PIN_PREFIX_MAP = {
    "11": ("ZONE_NORTH", 28.6139, 77.2090), # Delhi
    "12": ("ZONE_NORTH", 28.4595, 77.0266), # Haryana / Gurgaon
    "13": ("ZONE_NORTH", 30.3752, 76.7821), # Haryana / Ambala
    "14": ("ZONE_NORTH", 30.9010, 75.8573), # Punjab / Ludhiana
    "15": ("ZONE_NORTH", 30.2110, 74.9455), # Punjab / Bathinda
    "16": ("ZONE_NORTH", 30.7333, 76.7794), # Chandigarh
    "17": ("ZONE_NORTH", 31.1048, 77.1734), # Himachal Pradesh
    "18": ("ZONE_NORTH", 32.7266, 74.8570), # Jammu & Kashmir
    "19": ("ZONE_NORTH", 34.0837, 74.7973), # Srinagar
    "20": ("ZONE_NORTH", 27.8974, 78.0880), # UP West (Aligarh)
    "21": ("ZONE_NORTH", 25.4358, 81.8463), # UP (Prayagraj)
    "22": ("ZONE_NORTH", 26.8467, 80.9462), # UP (Lucknow)
    "23": ("ZONE_NORTH", 25.3176, 82.9739), # UP (Varanasi)
    "24": ("ZONE_NORTH", 30.3165, 78.0322), # Uttarakhand (Dehradun)
    "25": ("ZONE_NORTH", 28.9845, 77.7064), # UP (Meerut)
    "26": ("ZONE_NORTH", 29.3803, 79.4636), # Uttarakhand (Nainital)
    "27": ("ZONE_NORTH", 26.7606, 83.3732), # UP (Gorakhpur)
    "28": ("ZONE_NORTH", 27.1767, 78.0081), # UP (Agra)
    "30": ("ZONE_NORTH", 26.9124, 75.7873), # Rajasthan (Jaipur)
    "31": ("ZONE_NORTH", 24.5854, 73.7125), # Rajasthan (Udaipur)
    "32": ("ZONE_NORTH", 25.2138, 75.8648), # Rajasthan (Kota)
    "33": ("ZONE_NORTH", 28.0229, 73.3119), # Rajasthan (Bikaner)
    "34": ("ZONE_NORTH", 26.2389, 73.0243), # Rajasthan (Jodhpur)

    # Western Region (MH, GJ, Goa)
    "36": ("ZONE_WEST", 22.3039, 70.8022), # Gujarat (Rajkot)
    "37": ("ZONE_WEST", 23.2420, 69.6669), # Gujarat (Kutch)
    "38": ("ZONE_WEST", 23.0225, 72.5714), # Gujarat (Ahmedabad)
    "39": ("ZONE_WEST", 21.1702, 72.8311), # Gujarat (Surat / Vadodara)
    "40": ("ZONE_WEST", 19.0760, 72.8777), # Maharashtra (Mumbai)
    "41": ("ZONE_WEST", 18.5204, 73.8567), # Maharashtra (Pune)
    "42": ("ZONE_WEST", 19.9975, 73.7898), # Maharashtra (Nashik)
    "43": ("ZONE_WEST", 19.8762, 75.3433), # Maharashtra (Aurangabad)
    "44": ("ZONE_WEST", 21.1458, 79.0882), # Maharashtra (Nagpur)

    # Central Region (MP, CG)
    "45": ("ZONE_CENTRAL", 22.7196, 75.8577), # MP (Indore)
    "46": ("ZONE_CENTRAL", 23.2599, 77.4126), # MP (Bhopal)
    "47": ("ZONE_CENTRAL", 26.2183, 78.1828), # MP (Gwalior)
    "48": ("ZONE_CENTRAL", 23.1815, 79.9864), # MP (Jabalpur)
    "49": ("ZONE_CENTRAL", 21.2514, 81.6296), # Chhattisgarh (Raipur)

    # Southern Region (KA, TN, TS, AP, KL)
    "50": ("ZONE_SOUTH", 17.3850, 78.4867), # Telangana (Hyderabad)
    "51": ("ZONE_SOUTH", 14.6819, 77.6006), # AP (Anantapur / Tirupati)
    "52": ("ZONE_SOUTH", 16.5062, 80.6480), # AP (Vijayawada)
    "53": ("ZONE_SOUTH", 17.6868, 83.2185), # AP (Visakhapatnam)
    "56": ("ZONE_SOUTH", 12.9716, 77.5946), # Karnataka (Bengaluru)
    "57": ("ZONE_SOUTH", 12.9141, 74.8560), # Karnataka (Mangaluru / Mysuru)
    "58": ("ZONE_SOUTH", 15.3647, 75.1240), # Karnataka (Hubli / Belagavi)
    "59": ("ZONE_SOUTH", 15.8497, 74.4977), # Karnataka (Belagavi)
    "60": ("ZONE_SOUTH", 13.0827, 80.2707), # Tamil Nadu (Chennai)
    "61": ("ZONE_SOUTH", 10.7905, 78.7047), # Tamil Nadu (Tiruchirappalli)
    "62": ("ZONE_SOUTH", 9.9252, 78.1198),  # Tamil Nadu (Madurai)
    "63": ("ZONE_SOUTH", 12.9165, 79.1325), # Tamil Nadu (Vellore / Salem)
    "64": ("ZONE_SOUTH", 11.0168, 76.9558), # Tamil Nadu (Coimbatore)
    "67": ("ZONE_SOUTH", 11.2588, 75.7804), # Kerala (Kozhikode)
    "68": ("ZONE_SOUTH", 9.9312, 76.2673),  # Kerala (Kochi)
    "69": ("ZONE_SOUTH", 8.5241, 76.9366),  # Kerala (Thiruvananthapuram)

    # Eastern & North-Eastern Region (WB, OD, BR, JH, AS, NE)
    "70": ("ZONE_EAST", 22.5726, 88.3639), # West Bengal (Kolkata)
    "71": ("ZONE_EAST", 23.5204, 87.3119), # West Bengal (Durgapur / Asansol)
    "72": ("ZONE_EAST", 22.4257, 87.3199), # West Bengal (Medinipur)
    "73": ("ZONE_EAST", 26.7271, 88.3953), # West Bengal (Siliguri / Darjeeling)
    "74": ("ZONE_EAST", 22.7210, 88.4800), # West Bengal (North 24 Parganas)
    "75": ("ZONE_EAST", 20.2961, 85.8245), # Odisha (Bhubaneswar)
    "76": ("ZONE_EAST", 19.3149, 84.7941), # Odisha (Berhampur)
    "77": ("ZONE_EAST", 22.2604, 84.8536), # Odisha (Rourkela)
    "78": ("ZONE_EAST", 26.1445, 91.7362), # Assam (Guwahati)
    "79": ("ZONE_EAST", 23.8315, 91.2868), # North-East (Agartala / Shillong / Imphal)
    "80": ("ZONE_EAST", 25.5941, 85.1376), # Bihar (Patna)
    "81": ("ZONE_EAST", 25.2425, 86.9842), # Bihar (Bhagalpur)
    "82": ("ZONE_EAST", 24.7914, 85.0002), # Bihar (Gaya)
    "83": ("ZONE_EAST", 23.3441, 85.3096), # Jharkhand (Ranchi / Jamshedpur)
    "84": ("ZONE_EAST", 26.1209, 85.3647), # Bihar (Muzaffarpur)
    "85": ("ZONE_EAST", 25.7796, 87.4753), # Bihar (Purnia)
}

def detect_zone_by_pincode(db: Session, pincode: str) -> Optional[Zone]:
    """
    Finds zone corresponding to a given Indian postal PIN code.
    1. Checks exact match in database `ZoneArea`.
    2. Uses 2-digit PIN prefix rule covering all postal circles of India.
    3. Falls back to active default zone.
    """
    clean_pin = pincode.strip()
    if not clean_pin:
        return db.query(Zone).filter(Zone.is_active == True).first()

    # 1. Exact DB match
    area = db.query(ZoneArea).filter(ZoneArea.pincode == clean_pin).first()
    if area and area.zone:
        return area.zone

    # 2. 2-digit India Post Prefix Match
    if len(clean_pin) >= 2:
        prefix = clean_pin[:2]
        if prefix in PIN_PREFIX_MAP:
            target_code = PIN_PREFIX_MAP[prefix][0]
            matched_zone = db.query(Zone).filter(Zone.code == target_code).first()
            if matched_zone:
                return matched_zone

    # 3. 1-digit Macro Region Match (1,2: North, 3,4: West/Central, 5,6: South, 7,8: East)
    first_digit = clean_pin[0]
    macro_map = {
        "1": "ZONE_NORTH", "2": "ZONE_NORTH", "3": "ZONE_NORTH",
        "4": "ZONE_WEST",
        "5": "ZONE_SOUTH", "6": "ZONE_SOUTH",
        "7": "ZONE_EAST", "8": "ZONE_EAST",
    }
    if first_digit in macro_map:
        target_code = macro_map[first_digit]
        matched_zone = db.query(Zone).filter(Zone.code == target_code).first()
        if matched_zone:
            return matched_zone

    return db.query(Zone).filter(Zone.is_active == True).first()

def get_pincode_coordinates(db: Session, pincode: str) -> Tuple[float, float]:
    clean_pin = pincode.strip()
    area = db.query(ZoneArea).filter(ZoneArea.pincode == clean_pin).first()
    if area:
        return area.center_lat, area.center_lng

    if len(clean_pin) >= 2:
        prefix = clean_pin[:2]
        if prefix in PIN_PREFIX_MAP:
            return PIN_PREFIX_MAP[prefix][1], PIN_PREFIX_MAP[prefix][2]

    return 20.5937, 78.9629  # Geographical center of India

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
    pickup_zone_name = pickup_zone.name if pickup_zone else "Pan-India General Zone"
    drop_zone_name = drop_zone.name if drop_zone else "Pan-India General Zone"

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