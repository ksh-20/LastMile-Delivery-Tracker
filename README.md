# 🚚 Last-Mile Delivery Tracker & Logistics Management Platform

A high-performance, full-stack last-mile delivery management platform engineered with **FastAPI**, **React.js**, and **PostgreSQL**. Featuring a dynamic pricing and volumetric weight calculation engine, intelligent two-tier agent auto-assignment (Zone filtering + Haversine distance), real-time GPS telemetry, role-based access control (Admin, Delivery Agent, Customer), immutable tracking history, and self-service failed delivery rescheduling.

---

## 🌟 Key Features

### 1. Dynamic Rate Calculation Engine (Zero Hardcoding)
- **Volumetric Weight Billing**: Automatically calculates $(L \times W \times H) / 5000$ and bills on the higher of actual vs volumetric weight.
- **B2B vs B2C Rate Cards**: Fully admin-configurable base weight thresholds, base rates, incremental per-kg rates, and intra-zone vs inter-zone multipliers.
- **Configurable COD Surcharges**: Flat and percentage fee rules with minimum fee floors per order type.
- **Pre-Confirmation Quote**: Full pricing breakdown generated dynamically before customer confirms order.

### 2. Two-Tier Intelligent Driver Auto-Assignment
- **Tier 1 (Zone Constraint)**: Filters online delivery partners (`AVAILABLE`) within the shipment's pickup zone with capacity (`active_orders < max_capacity`).
- **Tier 2 (Geodesic Proximity)**: Calculates great-circle distance using the **Haversine formula** from the agent's real-time GPS coordinates to the pickup location, picking the nearest optimal agent.
- **Cross-Zone Overflow**: Gracefully falls back to nearest available adjacent agents if the primary zone has no free drivers.

### 3. Real-Time GPS Telemetry & Built-In Simulator
- **Live Geolocation Streaming**: Supports HTML5 browser Geolocation API for real-time mobile tracking.
- **Interactive GPS Simulator**: On-screen directional nudge pad, step controls, and organic route simulation allowing instant evaluation without requiring mobile hardware.

### 4. Resilient Failed Delivery & Reschedule Lifecycle
- **Status Flagging**: Drivers record structured failure reasons and proof notes.
- **Customer Notifications**: Real-time email dispatched with a direct self-service rescheduling link.
- **Reschedule State Machine**: Customer selects a new date and delivery slot; system increments `attempt_count`, resets status to `RESCHEDULED`, and re-triggers auto-dispatch for the new attempt.

### 5. Multi-Role Portals & 1-Click Persona Switcher
- **Customer Portal**: Rate estimator, booking wizard, order history, and tracking.
- **Agent Portal**: Availability toggle, live GPS broadcaster, active delivery queue, and step-by-step status transitions.
- **Admin Portal**: Executive KPI dashboards, manual and auto-dispatch controls, status override with audit logging, zone/pincode CRUD, rate card configurator, and live fleet radar map.
- **Public Tracking**: Instant AWB lookup with visual status stepper and interactive Leaflet map.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic v2, PyJWT, Passlib (Bcrypt) |
| **Frontend** | React 18, Vite, TailwindCSS, Lucide Icons, Leaflet / React-Leaflet, Axios |
| **Database** | PostgreSQL (Production) / SQLite (Zero-config local fallback) |
| **Notifications** | Gmail SMTP (Real TLS dispatch + simulated logging fallback) |
| **Deployment** | Railway all-in-one / Render |

---

## 📁 Repository Structure

```
LastMile/
├── backend/
│   ├── app/
│   │   ├── api/                 # REST API endpoints (auth, orders, agents, admin, tracking)
│   │   ├── core/                # Config, database session, JWT security
│   │   ├── models/              # SQLAlchemy database models
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── services/            # Pricing engine, auto-assigner, seed data, notifications
│   │   └── main.py              # FastAPI application entrypoint
│   ├── requirements.txt         # Python dependencies
│   └── .env.example             # Backend environment template
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client
│   │   ├── components/          # Reusable UI (OrderMap, Stepper, GPS Simulator, Quote Widget)
│   │   ├── context/             # AuthContext with 1-click persona switcher
│   │   ├── pages/               # Multi-role portals & public tracking
│   │   ├── App.jsx              # Role-protected routes
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── system_design.md             # 800-word System Design Write-up
├── Procfile                     # Railway / Render Procfile
├── railway.json                 # Railway deployment config
└── README.md                    # Documentation
```

---

## 🚀 Quickstart Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Configure .env from .env.example
cp .env.example .env

# Start FastAPI server (Database tables & demo seed data initialize automatically!)
uvicorn app.main:app --reload --port 8000
```
- API Swagger Documentation: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 2. Frontend Setup

```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start Vite dev server
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 👤 Pre-Seeded Demo Accounts (1-Click Switcher Available in UI)

| Role | Email | Password | Details |
|---|---|---|---|
| **System Admin** | `admin@lastmile.com` | `Admin@123` | Full control, tariff CRUD, live fleet radar |
| **Delivery Agent** | `agent.rahul@lastmile.com` | `Agent@123` | Zone Central, GPS broadcaster & order transitions |
| **Customer (B2C)** | `customer.b2c@example.com` | `Customer@123` | Aditi Sharma, retail booking & tracking |
| **Customer (B2B)** | `business.corp@enterprise.com` | `Customer@123` | NexGen Electronics, bulk shipping |

---

## 📐 Rate Calculation Engine Explanation

### 1. Volumetric Weight Formula
$$\text{Volumetric Weight (kg)} = \frac{\text{Length (cm)} \times \text{Width (cm)} \times \text{Height (cm)}}{5000}$$

### 2. Chargeable Weight
$$\text{Chargeable Weight} = \max(\text{Actual Weight}, \text{Volumetric Weight})$$

### 3. Shipping Fee Calculation
$$\text{Shipping Fee} = \text{Base Rate} + \left\lceil \max(0, \text{Chargeable Weight} - \text{Base Weight}) \right\rceil \times \text{Additional Per Kg Rate}$$

### 4. Cash on Delivery (COD) Fee
$$\text{COD Fee} = \max(\text{Flat Surcharge} + (\text{Shipping Fee} \times \text{Percentage Surcharge}), \text{Minimum Fee Floor})$$

### Example Calculation:
- Package: $60 \times 40 \times 30\text{ cm}$, Actual Weight: $12.0\text{ kg}$, Order: B2B Inter-Zone, Mode: COD
- Volumetric: $(60 \times 40 \times 30) / 5000 = 14.4\text{ kg}$
- Chargeable: $\max(12.0, 14.4) = 14.4\text{ kg}$
- Rate Card (B2B Inter-Zone): Base $5\text{ kg}$ @ ₹450.00, +₹35.00/extra kg
- Extra weight units: $\lceil 14.4 - 5 \rceil = 10\text{ kg}$ $\rightarrow$ $10 \times 35 = ₹350.00$
- Base + Extra = $₹450 + ₹350 = ₹800.00$
- COD (B2B): Flat ₹100 + $1.5\%$ of ₹800 ($₹12$) = ₹112.00
- **Total Amount**: $₹800 + ₹112 = ₹912.00$

---

## 📡 REST API Reference

### Authentication
- `POST /api/auth/register` — Register a customer or delivery agent account.
- `POST /api/auth/login` — Login with credentials, returns JWT bearer token.
- `POST /api/auth/me` — Retrieve current authenticated profile.

### Orders & Pricing
- `POST /api/orders/quote` — Compute dynamic rate breakdown (volumetric weight, chargeable weight, zone rate, COD fee).
- `POST /api/orders` — Create new delivery shipment with automatic zone detection and initial auto-dispatch attempt.
- `GET /api/orders` — List orders with filters (`status`, `zone_id`, `agent_id`, `order_type`, `search`).
- `GET /api/orders/{id}` — Get order details and complete tracking timeline.
- `POST /api/orders/{id}/status` — Update delivery status (`PICKED_UP`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELIVERED`, `FAILED`).
- `POST /api/orders/{id}/reschedule` — Reschedule a failed delivery, selecting new date/slot and triggering driver reassignment.
- `POST /api/orders/{id}/auto-assign` — Trigger two-tier intelligent auto-dispatch.
- `POST /api/orders/{id}/assign` — Manually assign a delivery agent.

### Delivery Agents & Telemetry
- `GET /api/agents/me` — Get agent profile, zone, and capacity load.
- `POST /api/agents/me/location` — Stream real-time GPS coordinates (lat/lng) and active timestamp.
- `POST /api/agents/me/status` — Toggle availability (`AVAILABLE`, `BUSY`, `OFFLINE`).
- `GET /api/agents/me/deliveries` — Get assigned active delivery queue.
- `GET /api/agents/all` — Get all delivery partners for live map view (Admin).

### Administration & Tariff Rules
- `GET /api/admin/kpis` — Executive KPI metrics (revenue, active deliveries, success rate).
- `GET/POST/PUT/DELETE /api/admin/zones` — Zone configuration CRUD.
- `GET/POST/PUT/DELETE /api/admin/areas` — Pincode and area mapping CRUD.
- `GET/POST/PUT/DELETE /api/admin/rate-cards` — B2B/B2C Intra/Inter rate card CRUD.
- `GET/PUT /api/admin/cod-surcharges/{order_type}` — COD surcharge configurator.

### Public Tracking
- `GET /api/tracking/{tracking_number}` — Public shipment lookup with full stepper, live map coordinates, and immutable audit logs.

---

## 🗄️ Database Schema Modeling

```mermaid
erDiagram
    USERS ||--o| AGENT_PROFILES : has
    USERS ||--o{ ORDERS : places
    ZONES ||--o{ ZONE_AREAS : contains
    ZONES ||--o{ AGENT_PROFILES : operates_in
    ZONES ||--o{ ORDERS : pickup_zone
    ZONES ||--o{ ORDERS : drop_zone
    AGENT_PROFILES ||--o{ ORDERS : assigned_to
    ORDERS ||--o{ ORDER_TRACKING_HISTORY : logs
    ORDERS ||--o{ NOTIFICATION_LOGS : triggers

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        enum role "CUSTOMER | AGENT | ADMIN"
        string phone
    }

    AGENT_PROFILES {
        int id PK
        int user_id FK
        int zone_id FK
        float current_lat
        float current_lng
        enum status "AVAILABLE | BUSY | OFFLINE"
        int max_capacity
        int current_active_orders
    }

    ZONES {
        int id PK
        string name
        string code UK
        string description
        boolean is_active
    }

    ZONE_AREAS {
        int id PK
        int zone_id FK
        string pincode UK
        string area_name
        string city
        float center_lat
        float center_lng
    }

    RATE_CARDS {
        int id PK
        enum order_type "B2B | B2C"
        boolean is_intra_zone
        float base_weight_kg
        float base_rate
        float additional_per_kg_rate
        float volumetric_divisor
        boolean is_active
    }

    ORDERS {
        int id PK
        string tracking_number UK
        int customer_id FK
        int assigned_agent_id FK
        enum order_type "B2B | B2C"
        enum payment_type "PREPAID | COD"
        float actual_weight_kg
        float volumetric_weight_kg
        float chargeable_weight_kg
        float total_amount
        enum status "CREATED | ASSIGNED | PICKED_UP | IN_TRANSIT | OUT_FOR_DELIVERY | DELIVERED | FAILED | RESCHEDULED"
        int attempt_count
    }

    ORDER_TRACKING_HISTORY {
        int id PK
        int order_id FK
        string from_status
        string to_status
        string actor_name
        string actor_role
        text notes
        float location_lat
        float location_lng
        datetime timestamp
    }
```

---

## ☁️ Deployment Guide (Railway / Render)

### Railway All-In-One Deployment
1. Create a new project on [Railway.app](https://railway.app).
2. Provision a **PostgreSQL** database.
3. Deploy this repository:
   - Backend Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Set environment variables in Railway:
     - `DATABASE_URL`: Automatically provided by Railway Postgres service.
     - `SECRET_KEY`: Random 64-character string.
     - `FRONTEND_URL`: URL of the deployed frontend.
     - `SMTP_USER` & `SMTP_PASSWORD`: (Optional) Gmail App Password for live emails.
4. Deploy the `frontend/` directory (e.g. as a Static Site or Node service):
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Set `VITE_API_URL` to your Railway backend URL (e.g. `https://your-backend.railway.app/api`).
