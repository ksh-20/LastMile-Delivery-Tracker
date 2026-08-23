# Last-Mile Delivery Tracker - System Design Specification

## 1. Executive Summary & Architecture Overview
The Last-Mile Delivery Management Platform is an end-to-end logistics platform designed to solve four core operational challenges across India: dynamic non-hardcoded pricing calculation, automated nationwide zone routing, intelligent geodesic driver auto-dispatch, and resilient failed-delivery recovery. The platform employs a decoupled service architecture consisting of a **FastAPI** backend with asynchronous request handling, a **PostgreSQL** relational database with immutable audit logs, and an interactive **React.js** frontend with real-time Leaflet telemetry, deployed on **Render**.

---

## 2. Dynamic Rate Calculation Engine
Logistics pricing requires flexible billing based on package volume, physical mass, customer tier (B2B vs B2C), spatial transit corridors across Indian states, and payment collection surcharges. The platform eliminates hardcoded tariffs by querying active `RateCard` and `CODSurcharge` database models at runtime.

### Mathematical Formulation
1. **Volumetric Weight Calculation**:
   $$\text{Volumetric Weight (kg)} = \frac{\text{Length (cm)} \times \text{Width (cm)} \times \text{Height (cm)}}{\text{Volumetric Divisor}}$$
   The divisor defaults to $5000$ (IATA logistics standard) and is fully customizable per rate card.
2. **Chargeable (Billable) Weight**:
   $$\text{Chargeable Weight} = \max(\text{Actual Weight}, \text{Volumetric Weight})$$
3. **Zone Tariff Lookup**:
   The engine retrieves the active rate card matching the shipment's `order_type` ($\text{B2B}$ or $\text{B2C}$) and route domain ($\text{Intra-Zone}$ if $\text{Pickup Zone} = \text{Drop Zone}$, else $\text{Inter-Zone}$).
4. **Weight-Tier Escalation**:
   $$\text{Shipping Fee} = \text{Base Rate} + \left\lceil \max(0, \text{Chargeable Weight} - \text{Base Weight}) \right\rceil \times \text{Additional Per Kg Rate}$$
5. **COD Surcharge**:
   If `payment_type == COD`, the fee is computed via:
   $$\text{COD Fee} = \max\left(\text{Flat Surcharge} + (\text{Subtotal} \times \text{Percentage Surcharge}), \text{Minimum Floor}\right)$$
6. **Total Billed Charge**:
   $$\text{Total Amount} = \text{Shipping Fee} + \text{COD Fee}$$

The breakdown is returned instantly via `/api/orders/quote` prior to order confirmation, ensuring complete pricing transparency.

---

## 3. Pan-India Zone Detection Approach
Geographical area management separates physical addresses from tariff computations via an indexed postal matrix:
- **Nationwide Zone Hierarchy**: Five macro logistics zones—**North** (Delhi, UP, RJ, PB, HR), **West** (MH, GJ, Goa), **South** (KA, TN, TS, AP, KL), **East** (WB, OD, BR, AS), and **Central** (MP, CG).
- **Relational Domain Model**: The `ZoneArea` entity stores postal pincodes mapped to foreign-keyed `Zone` parent records alongside geographic center coordinates $(\text{lat}_c, \text{lng}_c)$.
- **Smart Postal Circle Prefix Matcher**: When any 6-digit Indian PIN code is submitted, the engine executes an exact database check, followed by a 2-digit India Post postal circle prefix rule and 1-digit macro region fallback. This guarantees automatic, seamless zone detection and coordinates resolution across all 28 states and 8 union territories of India.
- **Intra vs Inter Classification**: If `pickup_zone_id == drop_zone_id`, the system tags the shipment as localized Intra-Zone; otherwise, it assigns Inter-Zone tariff matrices.

---

## 4. Two-Tier Intelligent Auto-Assignment Logic
Driver dispatch optimizes physical proximity, operational locality, and real-time partner workload.

### Algorithm Mechanics
```
Algorithm AutoDispatch(Order o):
  1. Filter AgentPool where status == AVAILABLE and current_active_orders < max_capacity
  2. Candidates = Agents in FilteredPool where agent.zone_id == o.pickup_zone_id
  3. If Candidates is Empty:
       Candidates = All agents in FilteredPool (Cross-Zone Fallback)
  4. If Candidates is Empty:
       Return None (Hold in queue for manual/next dispatch)
  5. For each agent a in Candidates:
       distance_a = Haversine(a.current_lat, a.current_lng, o.pickup_lat, o.pickup_lng)
  6. OptimalAgent = argmin(distance_a)
  7. Assign order to OptimalAgent, increment active orders, and append immutable audit trail.
```

### Geodesic Haversine Distance
Physical distance on Earth is calculated using great-circle geometry:
$$a = \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)$$
$$d = 2 R \cdot \operatorname{atan2}\left(\sqrt{a}, \sqrt{1-a}\right) \quad (R = 6371 \text{ km})$$

Agent availability is updated in real time via browser Geolocation API streaming or the built-in GPS telemetry simulator with quick city teleport across Indian metropolitan centers.

---

## 5. Failed Delivery Handling & Reschedule Lifecycle
Delivery failure resilience is critical to customer satisfaction and SLA compliance.

### Lifecycle State Machine & Audit History
```
[CREATED] ──> [ASSIGNED] ──> [PICKED_UP] ──> [IN_TRANSIT] ──> [OUT_FOR_DELIVERY] ──┬──> [DELIVERED] (Success)
                                                                                  └──> [FAILED] (Failure Logged)
                                                                                          │
                                                                           Customer Reschedules
                                                                                          │
                                                                                          ▼
                                                                                   [RESCHEDULED]
                                                                                          │
                                                                           Auto-Reassigned to Driver
                                                                                          │
                                                                                          ▼
                                                                                [ASSIGNED / ATTEMPT #2]
```

1. **Failure Audit & Driver Decoupling**: When marked `FAILED`, the system mandates a failure reason (e.g., Door locked, Cash not ready), releases the delivery partner back to the availability pool (`active_orders -= 1`), logs actor coordinates in `OrderTrackingHistory`, and dispatches an immediate email alert.
2. **Customer Self-Service Reschedule**: Customers access the rescheduling interface from email or dashboard to select a new calendar date and time window.
3. **Reassignment Trigger**: Rescheduling transitions the order to `RESCHEDULED`, increments `attempt_count`, and triggers the Two-Tier Auto-Assignment engine to allocate the nearest active driver for the new delivery window.
