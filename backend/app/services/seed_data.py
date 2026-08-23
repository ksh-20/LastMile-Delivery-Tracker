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

    print("[SEED] Seeding initial Pan-India Last-Mile Delivery Tracker data...")

    admin = User(
        name="System Admin",
        email="admin@lastmile.com",
        password_hash=get_password_hash("Admin@123"),
        role=UserRole.ADMIN,
        phone="+91 9876543210",
        company_name="Last-Mile Pan-India Logistics HQ"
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
        name="Bharat Electronics & Logistics Ltd",
        email="business.corp@enterprise.com",
        password_hash=get_password_hash("Customer@123"),
        role=UserRole.CUSTOMER,
        phone="+91 9822233445",
        company_name="Bharat Electronics"
    )
    db.add_all([customer_b2c, customer_b2b])
    db.commit()

    zones_data = [
        {"name": "North Zone", "code": "ZONE_NORTH", "desc": "Delhi NCR, Uttar Pradesh, Punjab, Haryana, Rajasthan, Chandigarh"},
        {"name": "West Zone", "code": "ZONE_WEST", "desc": "Maharashtra (Mumbai, Pune, Nagpur), Gujarat (Ahmedabad, Surat), Goa"},
        {"name": "South Zone", "code": "ZONE_SOUTH", "desc": "Karnataka (Bengaluru), Tamil Nadu (Chennai), Telangana (Hyderabad), Kerala"},
        {"name": "East Zone", "code": "ZONE_EAST", "desc": "West Bengal (Kolkata), Odisha (Bhubaneswar), Bihar (Patna), Assam & North-East"},
        {"name": "Central Zone", "code": "ZONE_CENTRAL", "desc": "Madhya Pradesh (Indore, Bhopal), Chhattisgarh (Raipur)"},
    ]

    zone_objs = {}
    for z in zones_data:
        zone_obj = Zone(name=z["name"], code=z["code"], description=z["desc"], is_active=True)
        db.add(zone_obj)
        db.flush()
        zone_objs[z["code"]] = zone_obj

    areas_data = [
        # North Zone (Delhi, UP, RJ, PB, HR, CH)
        {"zone": "ZONE_NORTH", "pincode": "110001", "name": "Connaught Place", "city": "New Delhi", "state": "Delhi", "lat": 28.6304, "lng": 77.2177},
        {"zone": "ZONE_NORTH", "pincode": "110016", "name": "Hauz Khas / IIT", "city": "New Delhi", "state": "Delhi", "lat": 28.5494, "lng": 77.2001},
        {"zone": "ZONE_NORTH", "pincode": "122002", "name": "DLF Cyber City", "city": "Gurugram", "state": "Haryana", "lat": 28.4905, "lng": 77.0886},
        {"zone": "ZONE_NORTH", "pincode": "201301", "name": "Sector 18", "city": "Noida", "state": "Uttar Pradesh", "lat": 28.5708, "lng": 77.3271},
        {"zone": "ZONE_NORTH", "pincode": "226001", "name": "Hazratganj", "city": "Lucknow", "state": "Uttar Pradesh", "lat": 26.8500, "lng": 80.9400},
        {"zone": "ZONE_NORTH", "pincode": "302001", "name": "MI Road / Pink City", "city": "Jaipur", "state": "Rajasthan", "lat": 26.9124, "lng": 75.7873},
        {"zone": "ZONE_NORTH", "pincode": "160017", "name": "Sector 17 Plaza", "city": "Chandigarh", "state": "Chandigarh", "lat": 30.7333, "lng": 76.7794},
        
        # West Zone (Mumbai, Pune, Ahmedabad, Surat, Nagpur)
        {"zone": "ZONE_WEST", "pincode": "400001", "name": "Fort / Nariman Point", "city": "Mumbai", "state": "Maharashtra", "lat": 18.9322, "lng": 72.8347},
        {"zone": "ZONE_WEST", "pincode": "400051", "name": "Bandra Kurla Complex (BKC)", "city": "Mumbai", "state": "Maharashtra", "lat": 19.0664, "lng": 72.8687},
        {"zone": "ZONE_WEST", "pincode": "400076", "name": "Powai / Hiranandani", "city": "Mumbai", "state": "Maharashtra", "lat": 19.1176, "lng": 72.9060},
        {"zone": "ZONE_WEST", "pincode": "411001", "name": "Shivajinagar / Pune Station", "city": "Pune", "state": "Maharashtra", "lat": 18.5308, "lng": 73.8475},
        {"zone": "ZONE_WEST", "pincode": "411057", "name": "Hinjawadi IT Park", "city": "Pune", "state": "Maharashtra", "lat": 18.5913, "lng": 73.7389},
        {"zone": "ZONE_WEST", "pincode": "380001", "name": "Navrangpura / Ashram Road", "city": "Ahmedabad", "state": "Gujarat", "lat": 23.0373, "lng": 72.5663},
        {"zone": "ZONE_WEST", "pincode": "395001", "name": "Ring Road Textile Hub", "city": "Surat", "state": "Gujarat", "lat": 21.1702, "lng": 72.8311},
        {"zone": "ZONE_WEST", "pincode": "440001", "name": "Sitabuldi / Zero Mile", "city": "Nagpur", "state": "Maharashtra", "lat": 21.1458, "lng": 79.0882},

        # South Zone (Bengaluru, Chennai, Hyderabad, Kochi)
        {"zone": "ZONE_SOUTH", "pincode": "560001", "name": "MG Road / Brigade Road", "city": "Bengaluru", "state": "Karnataka", "lat": 12.9756, "lng": 77.6066},
        {"zone": "ZONE_SOUTH", "pincode": "560034", "name": "Koramangala", "city": "Bengaluru", "state": "Karnataka", "lat": 12.9352, "lng": 77.6245},
        {"zone": "ZONE_SOUTH", "pincode": "560100", "name": "Electronic City", "city": "Bengaluru", "state": "Karnataka", "lat": 12.8452, "lng": 77.6602},
        {"zone": "ZONE_SOUTH", "pincode": "600001", "name": "George Town / Harbor", "city": "Chennai", "state": "Tamil Nadu", "lat": 13.0900, "lng": 80.2900},
        {"zone": "ZONE_SOUTH", "pincode": "600096", "name": "OMR IT Corridor", "city": "Chennai", "state": "Tamil Nadu", "lat": 12.9165, "lng": 80.2285},
        {"zone": "ZONE_SOUTH", "pincode": "500081", "name": "Hitec City / Madhapur", "city": "Hyderabad", "state": "Telangana", "lat": 17.4483, "lng": 78.3915},
        {"zone": "ZONE_SOUTH", "pincode": "500001", "name": "Abids / Koti", "city": "Hyderabad", "state": "Telangana", "lat": 17.3917, "lng": 78.4764},
        {"zone": "ZONE_SOUTH", "pincode": "682001", "name": "Fort Kochi", "city": "Kochi", "state": "Kerala", "lat": 9.9656, "lng": 76.2421},

        # East Zone (Kolkata, Bhubaneswar, Patna, Guwahati)
        {"zone": "ZONE_EAST", "pincode": "700001", "name": "BBD Bagh / Dalhousie", "city": "Kolkata", "state": "West Bengal", "lat": 22.5726, "lng": 88.3512},
        {"zone": "ZONE_EAST", "pincode": "700091", "name": "Salt Lake Sector V", "city": "Kolkata", "state": "West Bengal", "lat": 22.5802, "lng": 88.4357},
        {"zone": "ZONE_EAST", "pincode": "751001", "name": "Janpath / Master Canteen", "city": "Bhubaneswar", "state": "Odisha", "lat": 20.2700, "lng": 85.8400},
        {"zone": "ZONE_EAST", "pincode": "800001", "name": "Frazer Road / Dak Bunglow", "city": "Patna", "state": "Bihar", "lat": 25.6090, "lng": 85.1376},
        {"zone": "ZONE_EAST", "pincode": "781001", "name": "Paltan Bazaar / GS Road", "city": "Guwahati", "state": "Assam", "lat": 26.1800, "lng": 91.7500},

        # Central Zone (Indore, Bhopal, Raipur)
        {"zone": "ZONE_CENTRAL", "pincode": "452001", "name": "Rajwada / MG Road", "city": "Indore", "state": "Madhya Pradesh", "lat": 22.7196, "lng": 75.8577},
        {"zone": "ZONE_CENTRAL", "pincode": "452010", "name": "Vijay Nagar", "city": "Indore", "state": "Madhya Pradesh", "lat": 22.7533, "lng": 75.8937},
        {"zone": "ZONE_CENTRAL", "pincode": "462001", "name": "MP Nagar / New Market", "city": "Bhopal", "state": "Madhya Pradesh", "lat": 23.2599, "lng": 77.4126},
        {"zone": "ZONE_CENTRAL", "pincode": "492001", "name": "Pandri / Jaistambh", "city": "Raipur", "state": "Chhattisgarh", "lat": 21.2514, "lng": 81.6296},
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
        {"name": "Rahul Verma", "email": "agent.rahul@lastmile.com", "zone": "ZONE_NORTH", "lat": 28.6304, "lng": 77.2177, "vehicle": "Hero Splendor (Bike)"},
        {"name": "Rajesh Kulkarni", "email": "agent.rajesh@lastmile.com", "zone": "ZONE_WEST", "lat": 19.0760, "lng": 72.8777, "vehicle": "Honda Activa (Scooter)"},
        {"name": "Priya Nambiar", "email": "agent.priya@lastmile.com", "zone": "ZONE_SOUTH", "lat": 12.9716, "lng": 77.5946, "vehicle": "Ather 450X (EV)"},
        {"name": "Sneha Sen", "email": "agent.sneha@lastmile.com", "zone": "ZONE_EAST", "lat": 22.5726, "lng": 88.3639, "vehicle": "TVS Jupiter (Scooter)"},
        {"name": "Amit Sharma", "email": "agent.amit@lastmile.com", "zone": "ZONE_CENTRAL", "lat": 22.7196, "lng": 75.8577, "vehicle": "Bajaj Pulsar (Bike)"},
        {"name": "Karthik Reddy", "email": "agent.karthik@lastmile.com", "zone": "ZONE_SOUTH", "lat": 17.3850, "lng": 78.4867, "vehicle": "Ola S1 Pro (EV)"},
        {"name": "Vikram Rathore", "email": "agent.vikram@lastmile.com", "zone": "ZONE_NORTH", "lat": 26.9124, "lng": 75.7873, "vehicle": "Royal Enfield (Bike)"},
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
            description="B2C Local Intra-Zone Regional Delivery (Within Same Zone)",
            is_active=True
        ),
        RateCard(
            order_type=OrderType.B2C,
            is_intra_zone=False,
            base_weight_kg=1.0,
            base_rate=90.0,
            additional_per_kg_rate=45.0,
            volumetric_divisor=5000.0,
            description="B2C National Inter-Zone Delivery (Cross Zone / Pan-India)",
            is_active=True
        ),
        RateCard(
            order_type=OrderType.B2B,
            is_intra_zone=True,
            base_weight_kg=5.0,
            base_rate=220.0,
            additional_per_kg_rate=20.0,
            volumetric_divisor=5000.0,
            description="B2B Commercial Bulk Intra-Zone Regional Express",
            is_active=True
        ),
        RateCard(
            order_type=OrderType.B2B,
            is_intra_zone=False,
            base_weight_kg=5.0,
            base_rate=450.0,
            additional_per_kg_rate=35.0,
            volumetric_divisor=5000.0,
            description="B2B Commercial Bulk Inter-Zone Pan-India Corridor",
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
        tracking_number="TRK-2026-IND101",
        customer_id=customer_b2c.id,
        assigned_agent_id=agent_objs[2].id,
        order_type=OrderType.B2C,
        payment_type=PaymentType.PREPAID,
        pickup_name="FabIndia Gateway Hub",
        pickup_phone="+91 9811100111",
        pickup_address="Ground Floor, Fort Commercial District",
        pickup_pincode="400001",
        pickup_zone_id=zone_objs["ZONE_WEST"].id,
        pickup_lat=18.9322,
        pickup_lng=72.8347,
        drop_name="Vikram Seth",
        drop_phone="+91 9822200222",
        drop_address="4th Block, 100ft Road, Koramangala",
        drop_pincode="560034",
        drop_zone_id=zone_objs["ZONE_SOUTH"].id,
        drop_lat=12.9352,
        drop_lng=77.6245,
        length_cm=30.0,
        width_cm=25.0,
        height_cm=15.0,
        actual_weight_kg=2.0,
        volumetric_weight_kg=2.25, # (30*25*15)/5000 = 2.25
        chargeable_weight_kg=2.25,
        is_intra_zone=False,
        base_shipping_charge=90.0,
        weight_surcharge=90.0,     # ceil(2.25 - 1) = 2kg * 45 = 90
        cod_surcharge=0.0,
        total_amount=180.0,
        status=OrderStatus.OUT_FOR_DELIVERY,
        attempt_count=1,
        created_at=now - timedelta(hours=5)
    )
    agent_objs[2].current_active_orders += 1
    db.add(order1)
    db.flush()

    logs1 = [
        (OrderStatus.CREATED.value, "Inter-state shipment booked from Mumbai to Bengaluru.", now - timedelta(hours=5), "CUSTOMER", customer_b2c.name),
        (OrderStatus.ASSIGNED.value, "Allocated to delivery partner Priya Nambiar.", now - timedelta(hours=4), "SYSTEM", "Auto-Assignment Engine"),
        (OrderStatus.PICKED_UP.value, "Picked up from Fort logistics hub.", now - timedelta(hours=3), "AGENT", "Priya Nambiar"),
        (OrderStatus.IN_TRANSIT.value, "Arrived at Bengaluru South Sorting Facility.", now - timedelta(hours=1, minutes=30), "AGENT", "Priya Nambiar"),
        (OrderStatus.OUT_FOR_DELIVERY.value, "Out for delivery with Priya Nambiar in Koramangala.", now - timedelta(minutes=25), "AGENT", "Priya Nambiar"),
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
            location_lat=12.9400,
            location_lng=77.6200,
            timestamp=ts
        )
        db.add(th)
        prev_s = s

    order2 = Order(
        tracking_number="TRK-2026-IND202",
        customer_id=customer_b2b.id,
        assigned_agent_id=agent_objs[3].id,
        order_type=OrderType.B2B,
        payment_type=PaymentType.COD,
        pickup_name="Bharat Electronics Central Warehouse",
        pickup_phone="+91 9833300333",
        pickup_address="Block C, Connaught Place Logistics Node",
        pickup_pincode="110001",
        pickup_zone_id=zone_objs["ZONE_NORTH"].id,
        pickup_lat=28.6304,
        pickup_lng=77.2177,
        drop_name="Eastern Telematics Enterprise",
        drop_phone="+91 9844400444",
        drop_address="Sector V, Salt Lake Electronics Complex",
        drop_pincode="700091",
        drop_zone_id=zone_objs["ZONE_EAST"].id,
        drop_lat=22.5802,
        drop_lng=88.4357,
        length_cm=70.0,
        width_cm=50.0,
        height_cm=40.0,
        actual_weight_kg=22.0,
        volumetric_weight_kg=28.0, # (70*50*40)/5000 = 28.0
        chargeable_weight_kg=28.0, # Volumetric wins
        is_intra_zone=False,
        base_shipping_charge=450.0,
        weight_surcharge=805.0,    # ceil(28 - 5) = 23kg * 35 = 805
        cod_surcharge=118.83,      # Flat 100 + 1.5% of 1255 = 118.83
        total_amount=1373.83,
        status=OrderStatus.DELIVERED,
        attempt_count=1,
        created_at=now - timedelta(days=2)
    )
    db.add(order2)
    db.flush()

    logs2 = [
        (OrderStatus.CREATED.value, "B2B Pan-India Commercial Consignment booked.", now - timedelta(days=2), "CUSTOMER", customer_b2b.name),
        (OrderStatus.ASSIGNED.value, "Assigned to Sneha Sen.", now - timedelta(days=1, hours=20), "SYSTEM", "Auto-Assignment Engine"),
        (OrderStatus.PICKED_UP.value, "Freight collected from Connaught Place hub.", now - timedelta(days=1, hours=15), "AGENT", "Sneha Sen"),
        (OrderStatus.IN_TRANSIT.value, "Processed at Kolkata East Cargo terminal.", now - timedelta(hours=18), "AGENT", "Sneha Sen"),
        (OrderStatus.OUT_FOR_DELIVERY.value, "Out for final business delivery in Salt Lake Sector V.", now - timedelta(hours=6), "AGENT", "Sneha Sen"),
        (OrderStatus.DELIVERED.value, "Consignment safely delivered. Cash collection of ₹1,373.83 completed.", now - timedelta(hours=4), "AGENT", "Sneha Sen"),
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
            location_lat=22.5802,
            location_lng=88.4357,
            timestamp=ts
        )
        db.add(th)
        prev_s = s

    order3 = Order(
        tracking_number="TRK-2026-IND303",
        customer_id=customer_b2c.id,
        assigned_agent_id=None,
        order_type=OrderType.B2C,
        payment_type=PaymentType.COD,
        pickup_name="Deccan Handicrafts Hub",
        pickup_phone="+91 9855500555",
        pickup_address="FC Road, Shivajinagar",
        pickup_pincode="411001",
        pickup_zone_id=zone_objs["ZONE_WEST"].id,
        pickup_lat=18.5308,
        pickup_lng=73.8475,
        drop_name="Ananya Deshmukh",
        drop_phone="+91 9866600666",
        drop_address="Flat 802, Ocean Breeze, BKC",
        drop_pincode="400051",
        drop_zone_id=zone_objs["ZONE_WEST"].id,
        drop_lat=19.0664,
        drop_lng=72.8687,
        length_cm=35.0,
        width_cm=25.0,
        height_cm=15.0,
        actual_weight_kg=2.5,
        volumetric_weight_kg=2.63,
        chargeable_weight_kg=2.63,
        is_intra_zone=True,
        base_shipping_charge=50.0,
        weight_surcharge=60.0,
        cod_surcharge=40.0,
        total_amount=150.0,
        status=OrderStatus.FAILED,
        failure_reason="Customer unavailable / Office closed",
        failure_notes="Agent reached gate at 6:30 PM. Building access restricted after hours.",
        attempt_count=1,
        created_at=now - timedelta(hours=10)
    )
    db.add(order3)
    db.flush()

    logs3 = [
        (OrderStatus.CREATED.value, "Regional intra-zone shipment booked.", now - timedelta(hours=10), "CUSTOMER", customer_b2c.name),
        (OrderStatus.ASSIGNED.value, "Assigned to Agent Rajesh Kulkarni.", now - timedelta(hours=8), "SYSTEM", "Auto-Assignment Engine"),
        (OrderStatus.PICKED_UP.value, "Package collected in Pune.", now - timedelta(hours=6), "AGENT", "Rajesh Kulkarni"),
        (OrderStatus.IN_TRANSIT.value, "Dispatched via Mumbai-Pune expressway.", now - timedelta(hours=4), "AGENT", "Rajesh Kulkarni"),
        (OrderStatus.OUT_FOR_DELIVERY.value, "Out for delivery in BKC Mumbai.", now - timedelta(hours=2), "AGENT", "Rajesh Kulkarni"),
        (OrderStatus.FAILED.value, "Delivery failed: Customer unavailable / Office closed.", now - timedelta(hours=1), "AGENT", "Rajesh Kulkarni"),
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
            location_lat=19.0664,
            location_lng=72.8687,
            timestamp=ts
        )
        db.add(th)
        prev_s = s

    db.commit()
    print("[SEED] Pan-India database seeding complete!")