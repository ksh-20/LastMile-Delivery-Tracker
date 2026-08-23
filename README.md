# 🚚 Last-Mile Delivery Tracker & Pan-India Logistics Management Platform

A high-performance, full-stack delivery management and tracking platform built with **FastAPI**, **React.js**, and **PostgreSQL**, deployed seamlessly on **Render**. Featuring dynamic non-hardcoded rate calculations, volumetric weight billing, Pan-India postal circle zone routing, two-tier intelligent driver auto-dispatch (Zone filtering + Haversine distance), real-time GPS telemetry with city simulator, immutable tracking history, and self-service failed delivery rescheduling.

---

## 🌟 Key Features

### 1. Pan-India Dynamic Rate Engine (Zero Hardcoding)
- **Nationwide Zone Hierarchy**: Five macro logistics zones—**North** (Delhi, UP, RJ, PB, HR, CH), **West** (MH, GJ, Goa), **South** (KA, TN, TS, AP, KL), **East** (WB, OD, BR, AS), and **Central** (MP, CG).
- **Smart Postal Circle Prefix Matcher**: Any valid 6-digit Indian PIN code automatically maps to its respective geographical zone and reference coordinates via India Post routing rules.
- **Volumetric Weight Billing**: Automatically calculates $(L \times W \times H) / 5000$ and bills on the higher of actual vs volumetric weight.
- **B2B vs B2C Rate Cards**: Fully admin-configurable base weight thresholds, base rates, incremental per-kg rates, and intra-zone vs inter-zone multipliers.
- **Configurable COD Surcharges**: Flat and percentage fee rules with minimum fee floors per order type.
- **Pre-Confirmation Quote**: Full pricing breakdown generated dynamically before customer confirms order.

### 2. Two-Tier Intelligent Driver Auto-Assignment
- **Tier 1 (Zone Constraint)**: Filters online delivery partners (`AVAILABLE`) within the shipment's pickup zone with capacity (`active_orders < max_capacity`).
- **Tier 2 (Geodesic Proximity)**: Calculates great-circle distance using the **Haversine formula** from the agent's real-time GPS coordinates to the pickup location, picking the nearest optimal partner.
- **Cross-Zone Overflow**: Gracefully falls back to nearest available adjacent agents if the primary zone has no free drivers.

### 3. Real-Time GPS Telemetry & Pan-India City Simulator
- **Live Geolocation Streaming**: Supports HTML5 browser Geolocation API for real-time mobile tracking.
- **Interactive GPS Simulator**: Directional nudge controls and 1-click **Metro Teleport presets** (Delhi, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad, Pune, Ahmedabad, Jaipur, Indore) for instant evaluation across India.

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
| **Database** | PostgreSQL (Render Managed) / SQLite (Zero-config local fallback) |
| **Notifications** | Gmail SMTP (Real TLS dispatch + simulated logging fallback) |
| **Hosting & Cloud** | Render (Blueprint `render.yaml` with Web Service, Static Site & Postgres) |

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
│   ├── public/
│   │   └── _redirects           # Client-side routing rewrite for Render static site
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
├── render.yaml                  # Render Blueprint deployment configuration
├── Procfile                     # Web process definition
└── README.md                    # Documentation
```

---

## 🚀 Quickstart Guide (Local Development)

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

## ☁️ Deploying on Render (Step-by-Step Guide)

This repository is pre-configured with a Render Blueprint (`render.yaml`) that deploys the **FastAPI Backend**, **React Frontend**, and **PostgreSQL Database** in one click.

### Option A: Deploy with Render Blueprint (Recommended)
1. Push this repository to **GitHub**.
2. Log in to [Render.com](https://dashboard.render.com).
3. Click **New +** $\rightarrow$ **Blueprint**.
4. Connect your GitHub repository.
5. Render will automatically parse `render.yaml` and provision:
   - `lastmile-backend` (Python Web Service)
   - `lastmile-frontend` (Static Site with SPA rewrite rules)
   - `lastmile-db` (Managed PostgreSQL Database)
6. Click **Apply**. Render will build and deploy the complete stack!

---

### Option B: Manual Service Creation on Render Dashboard

If you prefer setting up services individually on the Render dashboard:

#### 1. Create PostgreSQL Database on Render
- Click **New +** $\rightarrow$ **PostgreSQL**.
- Name: `lastmile-db`, Database: `lastmile_db`.
- Copy the **Internal Database URL** (e.g. `postgresql://...`).

#### 2. Create Backend Web Service
- Click **New +** $\rightarrow$ **Web Service**.
- Root Directory: `backend`
- Runtime: `Python`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment Variables:
  - `DATABASE_URL`: Your Render PostgreSQL connection string.
  - `SECRET_KEY`: Random 64-character string.
  - `FRONTEND_URL`: Your Render frontend URL (e.g. `https://lastmile-frontend.onrender.com`).
  - `ENABLE_EMAIL_NOTIFICATIONS`: `true`
  - `SMTP_USER` & `SMTP_PASSWORD`: (Optional) Gmail App Password for live emails.

#### 3. Create Frontend Static Site
- Click **New +** $\rightarrow$ **Static Site**.
- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Environment Variables:
  - `VITE_API_URL`: Your Render backend URL + `/api` (e.g. `https://lastmile-backend.onrender.com/api`).
- Redirects / Rewrites:
  - Add Rewrite: Source `/*`, Destination `/index.html`, Action `Rewrite` (already supported via `frontend/public/_redirects`).

---

## 👤 Pre-Seeded Demo Accounts (1-Click Switcher Available in UI)

| Role | Email | Password | Details |
|---|---|---|---|
| **System Admin** | `admin@lastmile.com` | `Admin@123` | Full control, tariff CRUD, nationwide fleet radar |
| **Delivery Agent** | `agent.rahul@lastmile.com` | `Agent@123` | Delhi NCR partner, GPS broadcaster & order transitions |
| **Delivery Agent** | `agent.priya@lastmile.com` | `Agent@123` | Bengaluru partner (South Zone) |
| **Delivery Agent** | `agent.rajesh@lastmile.com` | `Agent@123` | Mumbai partner (West Zone) |
| **Customer (B2C)** | `customer.b2c@example.com` | `Customer@123` | Aditi Sharma, retail booking & tracking |
| **Customer (B2B)** | `business.corp@enterprise.com` | `Customer@123` | Bharat Electronics, bulk shipping |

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

### Example Calculation (Inter-Zone B2B Bulk COD):
- Route: Delhi (`110001`) $\rightarrow$ Kolkata (`700091`), Dimensions: $70 \times 50 \times 40\text{ cm}$, Actual Weight: $22.0\text{ kg}$, Mode: COD
- Volumetric: $(70 \times 50 \times 40) / 5000 = 28.0\text{ kg}$
- Chargeable: $\max(22.0, 28.0) = 28.0\text{ kg}$ (Volumetric applies)
- Rate Card (B2B Inter-Zone): Base $5\text{ kg}$ @ ₹450.00, +₹35.00/extra kg
- Extra weight units: $\lceil 28 - 5 \rceil = 23\text{ kg}$ $\rightarrow$ $23 \times 35 = ₹805.00$
- Subtotal Shipping: $₹450 + ₹805 = ₹1255.00$
- COD (B2B): Flat ₹100 + $1.5\%$ of ₹1255 ($₹18.83$) = ₹118.83
- **Total Amount**: $₹1255 + ₹118.83 = ₹1373.83$

---

## 📡 REST API Reference

### Authentication
- `POST /api/auth/register` — Register a customer or delivery agent account.
- `POST /api/auth/login` — Login with credentials, returns JWT bearer token.
- `GET /api/auth/me` — Retrieve current authenticated profile.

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
  - Try Demo Tracking IDs: `TRK-2026-IND101`, `TRK-2026-IND202`, `TRK-2026-IND303`
