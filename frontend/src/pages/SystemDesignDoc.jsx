import React from 'react';
import { BookOpen, Layers, MapPin, Sparkles, RotateCcw, ShieldCheck, Database, Server } from 'lucide-react';

export default function SystemDesignDoc() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Deliverable #4: System Architecture & Design Specification</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          System Design Document: Last-Mile Delivery Platform
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Executive design breakdown covering the Rate Calculation Engine, Zone Detection, Intelligent Auto-Assignment, and Failed Delivery Reschedule Lifecycle.
        </p>
      </div>

      {/* Document Sections */}
      <div className="space-y-6 text-slate-300 text-sm leading-relaxed">
        
        {/* Section 1: Rate Calculation Engine */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-brand-400">
            <Layers className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">1. Rate Calculation Engine</h2>
          </div>
          <p>
            The dynamic pricing engine is engineered to calculate precise, transparent tariffs without hardcoded constants. The pricing pipeline executes in four deterministic stages upon order quoting or booking:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
            <li>
              <strong>Volumetric Weight Calculation:</strong> Follows standard international freight conventions:
              <code className="block bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-brand-300 my-1">
                Volumetric Weight (kg) = (Length_cm × Width_cm × Height_cm) / Volumetric_Divisor
              </code>
              The divisor defaults to <code>5000</code> and is fully admin-configurable in database rate cards.
            </li>
            <li>
              <strong>Chargeable (Billable) Weight:</strong> Evaluated as <code>max(Actual_Weight, Volumetric_Weight)</code>.
            </li>
            <li>
              <strong>Rate Card Lookup & Weight Increments:</strong> The system queries active <code>RateCard</code> records based on <code>order_type</code> (B2B vs B2C) and routing domain (Intra-Zone if <code>pickup_zone == drop_zone</code>, otherwise Inter-Zone). If chargeable weight exceeds the card's <code>base_weight_kg</code>, incremental charges apply via:
              <code className="block bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-slate-200 my-1">
                Shipping Fee = Base_Rate + ceil(Chargeable_Weight - Base_Weight) × Additional_Per_Kg_Rate
              </code>
            </li>
            <li>
              <strong>COD Surcharge Layer:</strong> If the payment mode is Cash-on-Delivery (COD), the system queries the active <code>CODSurcharge</code> config for that order type, applying flat fee plus percentage value subject to a minimum floor.
            </li>
          </ul>
        </div>

        {/* Section 2: Zone Detection Approach */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-400">
            <MapPin className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">2. Zone Detection Approach</h2>
          </div>
          <p>
            The platform decouples physical addresses from pricing zones through a high-performance relational mapping model:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
            <li>
              <strong>Pincode & Locality Index:</strong> The <code>ZoneArea</code> table maps postal pincodes to administrative <code>Zone</code> entities with center coordinates (lat/lng).
            </li>
            <li>
              <strong>Lookup Pipeline:</strong> When a user inputs pickup and drop postal codes, the system executes an indexed query <code>ZoneArea.pincode == input_pincode</code>. If matched, the associated <code>Zone</code> and reference coordinates are attached immediately.
            </li>
            <li>
              <strong>Intra vs Inter Classification:</strong> Comparing <code>pickup_zone_id == drop_zone_id</code> instantly determines whether the shipment qualifies for localized intra-zone tariffs or cross-zone inter-city tariffs.
            </li>
          </ul>
        </div>

        {/* Section 3: Two-Tier Intelligent Auto-Assignment */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Sparkles className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">3. Auto-Assignment Logic & Agent Availability</h2>
          </div>
          <p>
            Auto-dispatch operates via a two-tier optimization algorithm balancing locality and real-time physical proximity:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
            <li>
              <strong>Availability & Capacity Constraint:</strong> Candidate agents must have status <code>AVAILABLE</code> and current workload <code>current_active_orders &lt; max_capacity</code>.
            </li>
            <li>
              <strong>Tier 1 (Zone Filtering):</strong> First filters available agents operating inside the order's pickup zone.
            </li>
            <li>
              <strong>Tier 2 (Haversine Geodesic Distance):</strong> For all candidate agents, computes great-circle distance from agent's live GPS coordinates <code>(lat_a, lng_a)</code> to the pickup location <code>(lat_p, lng_p)</code> using the Haversine formula:
              <code className="block bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-amber-300 my-1">
                d = 2R · arcsin(√(sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2)))
              </code>
            </li>
            <li>
              <strong>Zone Overflow Fallback:</strong> If no driver in the immediate zone is free, the algorithm dynamically expands to nearest available agents across adjacent zones, preventing unassigned delivery bottlenecks.
            </li>
          </ul>
        </div>

        {/* Section 4: Failed Delivery & Reschedule Handling */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-rose-400">
            <RotateCcw className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">4. Failed Delivery Handling & Lifecycle Rescheduling</h2>
          </div>
          <p>
            Failed delivery handling guarantees operational resilience and seamless customer recovery:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
            <li>
              <strong>Failure Flagging & Actor Audit:</strong> When a driver marks delivery as <code>FAILED</code>, the system mandates a failure reason (e.g., Door locked, Cash not ready), decrements the driver's active load, records immutable audit history with timestamp and coordinates, and sends an immediate alert email with a direct rescheduling link.
            </li>
            <li>
              <strong>Customer Self-Serve Rescheduling:</strong> Customers pick a new delivery date and preferred delivery window from their portal.
            </li>
            <li>
              <strong>Lifecycle State Machine:</strong> The order transitions to <code>RESCHEDULED</code>, increments <code>attempt_count</code>, and automatically triggers the two-tier auto-assignment engine to dispatch an optimal agent for the rescheduled attempt.
            </li>
          </ul>
        </div>

      </div>
    </div>
  );
}
