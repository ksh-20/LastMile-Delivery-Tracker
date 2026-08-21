import random
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.core.security import get_password_hash
from app.models.models import (
    User, UserRole, AgentProfile, AgentStatus, Zone, ZoneArea,
    RateCard, CODSurcharge, Order, OrderType, PaymentType,
    OrderStatus, OrderTrackingHistory, NotificationLog,
    NotificationChannel, NotificationStatus
)

def seed_database(db: Session):
    if db.query(User).filter(User.email == "admin@lastmile.com").first():
        return

    print("[SEED] Seeding initial Last-Mile Delivery Tracker data...")

    admin = User(
        name="System Admin",
        email="admin@lastmile.com",
        password_hash=get_password_hash("Admin@123"),
        role=UserRole.ADMIN,
        phone="+91 9876543210",
        company_name="Last-Mile Logistics HQ"
    )
    db.add(admin)

    customer_b2c = User(
        name="Aditi Sharma",
        email="customer.b2c@example.com",
        password_hash=get_password_hash("Customer@123"),
        role=UserRole.CUSTOMER,
        phone="+91 9811122334"
    )
    customer_b2b = User(
        name="NexGen Electronics Pvt Ltd",
        email="business.corp@enterprise.com",
        password_hash=get_password_hash("Customer@123"),
        role=UserRole.CUSTOMER,
        phone="+91 9822233445",
        company_name="NexGen Electronics"
    )
    db.add_all([customer_b2c, customer_b2b])
    db.commit()

    zones_data = [
        {"name": "North Zone", "code": "ZONE_NORTH", "desc": "North Delhi, Model Town, Rohini, Civil Lines"},
        {"name": "South Zone", "code": "ZONE_SOUTH", "desc": "South Delhi, Hauz Khas, Saket, Greater Kailash"},
        {"name": "Central Zone", "code": "ZONE_CENTRAL", "desc": "Connaught Place, Karol Bagh, Paharganj"},
        {"name": "West Zone", "code": "ZONE_WEST", "desc": "Janakpuri, Rajouri Garden, Punjabi Bagh"},
        {"name": "East Zone", "code": "ZONE_EAST", "desc": "Laxmi Nagar, Mayur Vihar, Preet Vihar"},
    ]

    zone_objs = {}
    for z in zones_data:
        zone_obj = Zone(name=z["name"], code=z["code"], description=z["desc"], is_active=True)
        db.add(zone_obj)
        db.flush()
        zone_objs[z["code"]] = zone_obj

    areas_data = [
        {"zone": "ZONE_CENTRAL", "pincode": "110001", "name": "Connaught Place", "city": "New Delhi", "state": "Delhi", "lat": 28.6304, "lng": 77.2177},
        {"zone": "ZONE_CENTRAL", "pincode": "110005", "name": "Karol Bagh", "city": "New Delhi", "state": "Delhi", "lat": 28.6517, "lng": 77.1906},
        {"zone": "ZONE_CENTRAL", "pincode": "110055", "name": "Paharganj", "city": "New Delhi", "state": "Delhi", "lat": 28.6432, "lng": 77.2144},
        
        {"zone": "ZONE_NORTH", "pincode": "110007", "name": "Civil Lines / University", "city": "Delhi", "state": "Delhi", "lat": 28.6816, "lng": 77.2227},
        {"zone": "ZONE_NORTH", "pincode": "110009", "name": "Model Town", "city": "Delhi", "state": "Delhi", "lat": 28.7028, "lng": 77.1931},
        {"zone": "ZONE_NORTH", "pincode": "110085", "name": "Rohini Sector 7", "city": "Delhi", "state": "Delhi", "lat": 28.7164, "lng": 77.1147},

        {"zone": "ZONE_SOUTH", "pincode": "110016", "name": "Hauz Khas", "city": "New Delhi", "state": "Delhi", "lat": 28.5494, "lng": 77.2001},
        {"zone": "ZONE_SOUTH", "pincode": "110017", "name": "Saket / Malviya Nagar", "city": "New Delhi", "state": "Delhi", "lat": 28.5244, "lng": 77.2167},
        {"zone": "ZONE_SOUTH", "pincode": "110048", "name": "Greater Kailash", "city": "New Delhi", "state": "Delhi", "lat": 28.5367, "lng": 77.2384},

        {"zone": "ZONE_WEST", "pincode": "110058", "name": "Janakpuri", "city": "New Delhi", "state": "Delhi", "lat": 28.6219, "lng": 77.0878},
        {"zone": "ZONE_WEST", "pincode": "110027", "name": "Rajouri Garden", "city": "New Delhi", "state": "Delhi", "lat": 28.6473, "lng": 77.1215},
        {"zone": "ZONE_WEST", "pincode": "110026", "name": "Punjabi Bagh", "city": "New Delhi", "state": "Delhi", "lat": 28.6692, "lng": 77.1284},

        {"zone": "ZONE_EAST", "pincode": "110092", "name": "Laxmi Nagar", "city": "Delhi", "state": "Delhi", "lat": 28.6318, "lng": 77.2776},
        {"zone": "ZONE_EAST", "pincode": "110091", "name": "Mayur Vihar Phase 1", "city": "Delhi", "state": "Delhi", "lat": 28.6094, "lng": 77.2974},
        {"zone": "ZONE_EAST", "pincode": "110095", "name": "Preet Vihar", "city": "Delhi", "state": "Delhi", "lat": 28.6454, "lng": 77.2941},
    ]

    for area in areas_data:
        area_obj = ZoneArea(
            zone_id=zone_objs[area["zone"]].id,
            pincode=area["pincode"],
            area_name=area["name"],
            city=area["city"],
            state=area["state"],
            center_lat=area["lat"],
            center_lng=area["lng"]
        )
        db.add(area_obj)

    agents_data = [
        {"name": "Rahul Verma", "email": "agent.rahul@lastmile.com", "zone": "ZONE_CENTRAL", "lat": 28.6310, "lng": 77.2180, "vehicle": "Hero Splendor (Bike)"},
        {"name": "Priya Nambiar", "email": "agent.priya@lastmile.com", "zone": "ZONE_SOUTH", "lat": 28.5250, "lng": 77.2170, "vehicle": "Honda Activa (Scooter)"},
        {"name": "Vikram Singh", "email": "agent.vikram@lastmile.com", "zone": "ZONE_WEST", "lat": 28.6225, "lng": 77.0885, "vehicle": "TVS Ntorq (Scooter)"},
        {"name": "Sneha Gupta", "email": "agent.sneha@lastmile.com", "zone": "ZONE_EAST", "lat": 28.6325, "lng": 77.2785, "vehicle": "Ather 450X (EV)"},
        {"name": "Amit Choudhary", "email": "agent.amit@lastmile.com", "zone": "ZONE_NORTH", "lat": 28.6820, "lng": 77.2230, "vehicle": "Bajaj Pulsar (Bike)"},
    ]

    agent_objs = []
    for a in agents_data:
        u = User(
            name=a["name"],
            email=a["email"],
            password_hash=get_password_hash("Agent@123"),
            role=UserRole.AGENT,
            phone=f"+91 99000{random.randint(10000, 99999)}"
        )
        db.add(u)
        db.flush()

        ap = AgentProfile(
            user_id=u.id,
            zone_id=zone_objs[a["zone"]].id,
            vehicle_type=a["vehicle"],
            current_lat=a["lat"],
            current_lng=a["lng"],
            status=AgentStatus.AVAILABLE,
            max_capacity=6,
            current_active_orders=0
        )
        db.add(ap)
        db.flush()
        agent_objs.append(ap)

    rate_cards = [
        RateCard(
            order_type=OrderType.B2C,
            is_intra_zone=True,
            base_weight_kg=1.0,
            base_rate=50.0,
            additional_per_kg_rate=30.0,
            volumetric_divisor=5000.0,
            description="B2C Local Intra-Zone Delivery (Same Zone)",
            is_active=True
        ),
        RateCard(
            order_type=OrderType.B2C,
            is_intra_zone=False,
            base_weight_kg=1.0,
            base_rate=90.0,
            additional_per_kg_rate=45.0,
            volumetric_divisor=5000.0,
            description="B2C Inter-Zone City Wide Delivery (Cross Zone)",
            is_active=True
        ),
        RateCard(
            order_type=OrderType.B2B,
            is_intra_zone=True,
            base_weight_kg=5.0,
            base_rate=220.0,
            additional_per_kg_rate=20.0,
            volumetric_divisor=5000.0,
            description="B2B Commercial Bulk Intra-Zone",
            is_active=True
        ),
        RateCard(
            order_type=OrderType.B2B,
            is_intra_zone=False,
            base_weight_kg=5.0,
            base_rate=450.0,
            additional_per_kg_rate=35.0,
            volumetric_divisor=5000.0,
            description="B2B Commercial Bulk Inter-Zone",
            is_active=True
        ),
    ]
    db.add_all(rate_cards)

    cod_cards = [
        CODSurcharge(
            order_type=OrderType.B2C,
            flat_surcharge=40.0,
            percentage_surcharge=0.0,
            min_cod_fee=40.0,
            is_active=True
        ),
        CODSurcharge(
            order_type=OrderType.B2B,
            flat_surcharge=100.0,
            percentage_surcharge=1.5,
            min_cod_fee=100.0,
            is_active=True
        )
    ]
    db.add_all(cod_cards)
    db.commit()

    now = datetime.now(timezone.utc)
    order1 = Order(
        tracking_number="TRK-2026-DEL101",
        customer_id=customer_b2c.id,
        assigned_agent_id=agent_objs[0].id,
        order_type=OrderType.B2C,
        payment_type=PaymentType.PREPAID,
        pickup_name="StyleBoutique CP",
        pickup_phone="+91 9811100111",
        pickup_address="Block B, Inner Circle, Connaught Place",
        pickup_pincode="110001",
        pickup_zone_id=zone_objs["ZONE_CENTRAL"].id,
        pickup_lat=28.6304,
        pickup_lng=77.2177,
        drop_name="Karan Malhotra",
        drop_phone="+91 9822200222",
        drop_address="45/2 Karol Bagh Market Road",
        drop_pincode="110005",
        drop_zone_id=zone_objs["ZONE_CENTRAL"].id,
        drop_lat=28.6517,
        drop_lng=77.1906,
        length_cm=25.0,
        width_cm=20.0,
        height_cm=10.0,
        actual_weight_kg=1.2,
        volumetric_weight_kg=1.0,
        chargeable_weight_kg=1.2,
        is_intra_zone=True,
        base_shipping_charge=50.0,
        weight_surcharge=30.0,
        cod_surcharge=0.0,
        total_amount=80.0,
        status=OrderStatus.OUT_FOR_DELIVERY,
        attempt_count=1,
        created_at=now - timedelta(hours=3)
    )
    agent_objs[0].current_active_orders += 1
    db.add(order1)
    db.flush()

    logs1 = [
        (OrderStatus.CREATED.value, "Order placed by customer Aditi Sharma.", now - timedelta(hours=3), "CUSTOMER", customer_b2c.name),
        (OrderStatus.ASSIGNED.value, f"Assigned to delivery agent {agent_objs[0].user.name}.", now - timedelta(hours=2, minutes=30), "SYSTEM", "Auto-Assignment Engine"),
        (OrderStatus.PICKED_UP.value, "Package picked up from StyleBoutique CP.", now - timedelta(hours=1, minutes=45), "AGENT", agent_objs[0].user.name),
        (OrderStatus.IN_TRANSIT.value, "Shipment in transit to delivery location.", now - timedelta(hours=1), "AGENT", agent_objs[0].user.name),
        (OrderStatus.OUT_FOR_DELIVERY.value, "Out for delivery with Rahul Verma. Reaching shortly.", now - timedelta(minutes=20), "AGENT", agent_objs[0].user.name),
    ]
    prev_s = None
    for s, notes, ts, role, actor in logs1:
        th = OrderTrackingHistory(
            order_id=order1.id,
            from_status=prev_s,
            to_status=s,
            actor_name=actor,
            actor_role=role,
            notes=notes,
            location_lat=28.6350,
            location_lng=77.2100,
            timestamp=ts
        )
        db.add(th)
        prev_s = s

    order2 = Order(
        tracking_number="TRK-2026-DEL202",
        customer_id=customer_b2b.id,
        assigned_agent_id=agent_objs[1].id,
        order_type=OrderType.B2B,
        payment_type=PaymentType.COD,
        pickup_name="NexGen Warehouse Okhla",
        pickup_phone="+91 9833300333",
        pickup_address="Phase 3, Okhla Industrial Area, South Zone",
        pickup_pincode="110020",
        pickup_zone_id=zone_objs["ZONE_SOUTH"].id,
        pickup_lat=28.5244,
        pickup_lng=77.2167,
        drop_name="Apex Retailers Rohini",
        drop_phone="+91 9844400444",
        drop_address="Sector 7 Commercial Complex, Rohini",
        drop_pincode="110085",
        drop_zone_id=zone_objs["ZONE_NORTH"].id,
        drop_lat=28.7164,
        drop_lng=77.1147,
        length_cm=60.0,
        width_cm=40.0,
        height_cm=30.0,
        actual_weight_kg=12.0,
        volumetric_weight_kg=14.4,
        chargeable_weight_kg=14.4,
        is_intra_zone=False,
        base_shipping_charge=450.0,
        weight_surcharge=350.0,
        cod_surcharge=112.0,
        total_amount=912.0,
        status=OrderStatus.DELIVERED,
        attempt_count=1,
        created_at=now - timedelta(days=1)
    )
    db.add(order2)
    db.flush()

    logs2 = [
        (OrderStatus.CREATED.value, "B2B Bulk shipment booked.", now - timedelta(days=1), "CUSTOMER", customer_b2b.name),
        (OrderStatus.ASSIGNED.value, "Assigned to Agent Priya Nambiar.", now - timedelta(hours=22), "SYSTEM", "Auto-Assignment Engine"),
        (OrderStatus.PICKED_UP.value, "Package collected from Okhla hub.", now - timedelta(hours=20), "AGENT", "Priya Nambiar"),
        (OrderStatus.IN_TRANSIT.value, "Moving via Outer Ring Road corridor.", now - timedelta(hours=15), "AGENT", "Priya Nambiar"),
        (OrderStatus.OUT_FOR_DELIVERY.value, "Final delivery attempt in Rohini Sector 7.", now - timedelta(hours=6), "AGENT", "Priya Nambiar"),
        (OrderStatus.DELIVERED.value, "Shipment delivered. Cash payment of ₹912.00 received.", now - timedelta(hours=4), "AGENT", "Priya Nambiar"),
    ]
    prev_s = None
    for s, notes, ts, role, actor in logs2:
        th = OrderTrackingHistory(
            order_id=order2.id,
            from_status=prev_s,
            to_status=s,
            actor_name=actor,
            actor_role=role,
            notes=notes,
            location_lat=28.7164,
            location_lng=77.1147,
            timestamp=ts
        )
        db.add(th)
        prev_s = s

    order3 = Order(
        tracking_number="TRK-2026-DEL303",
        customer_id=customer_b2c.id,
        assigned_agent_id=None,
        order_type=OrderType.B2C,
        payment_type=PaymentType.COD,
        pickup_name="Urban Craft Hauz Khas",
        pickup_phone="+91 9855500555",
        pickup_address="E-14 Hauz Khas Village",
        pickup_pincode="110016",
        pickup_zone_id=zone_objs["ZONE_SOUTH"].id,
        pickup_lat=28.5494,
        pickup_lng=77.2001,
        drop_name="Vikas Anand",
        drop_phone="+91 9866600666",
        drop_address="Flat 402, Mayur Vihar Pocket 1",
        drop_pincode="110091",
        drop_zone_id=zone_objs["ZONE_EAST"].id,
        drop_lat=28.6094,
        drop_lng=77.2974,
        length_cm=30.0,
        width_cm=20.0,
        height_cm=15.0,
        actual_weight_kg=2.0,
        volumetric_weight_kg=1.8,
        chargeable_weight_kg=2.0,
        is_intra_zone=False,
        base_shipping_charge=90.0,
        weight_surcharge=45.0,
        cod_surcharge=40.0,
        total_amount=175.0,
        status=OrderStatus.FAILED,
        failure_reason="Customer unavailable / Door locked",
        failure_notes="Agent attempted call 3 times. Customer unreachable. Door locked.",
        attempt_count=1,
        created_at=now - timedelta(hours=8)
    )
    db.add(order3)
    db.flush()

    logs3 = [
        (OrderStatus.CREATED.value, "Order created.", now - timedelta(hours=8), "CUSTOMER", customer_b2c.name),
        (OrderStatus.ASSIGNED.value, "Assigned to Agent Sneha Gupta.", now - timedelta(hours=7), "SYSTEM", "Auto-Assignment Engine"),
        (OrderStatus.PICKED_UP.value, "Picked up from Hauz Khas.", now - timedelta(hours=5), "AGENT", "Sneha Gupta"),
        (OrderStatus.OUT_FOR_DELIVERY.value, "Out for delivery in Mayur Vihar.", now - timedelta(hours=3), "AGENT", "Sneha Gupta"),
        (OrderStatus.FAILED.value, "Delivery failed: Customer unavailable / Door locked.", now - timedelta(hours=1), "AGENT", "Sneha Gupta"),
    ]
    prev_s = None
    for s, notes, ts, role, actor in logs3:
        th = OrderTrackingHistory(
            order_id=order3.id,
            from_status=prev_s,
            to_status=s,
            actor_name=actor,
            actor_role=role,
            notes=notes,
            location_lat=28.6094,
            location_lng=77.2974,
            timestamp=ts
        )
        db.add(th)
        prev_s = s

    db.commit()
    print("[SEED] Database seeding complete!")