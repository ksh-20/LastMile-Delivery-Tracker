import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Search, Package, Truck, MapPin, Calendar, 
  Clock, Shield, RotateCcw, CheckCircle2, AlertTriangle, 
  ArrowRight, CreditCard, Scale, User 
} from 'lucide-react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import TrackingStepper from '../../components/TrackingStepper';
import OrderMap from '../../components/OrderMap';
import RescheduleModal from '../../components/RescheduleModal';

export default function PublicTracking() {
  const { trackingNumber } = useParams();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState(trackingNumber || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  const fetchTracking = async (trkNum) => {
    if (!trkNum) return;
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/tracking/${trkNum.trim()}`);
      setOrder(res.data);
    } catch (err) {
      console.error('Failed to load tracking:', err);
      setOrder(null);
      setError(err.response?.data?.detail || `Shipment #${trkNum} not found in tracking records.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (trackingNumber) {
      setSearchInput(trackingNumber);
      fetchTracking(trackingNumber);
    } else {
      // Default demo tracking number for instant preview
      fetchTracking('TRK-2026-DEL101');
    }
  }, [trackingNumber]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/track/${searchInput.trim()}`);
      fetchTracking(searchInput.trim());
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Search Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs font-semibold">
          <Truck className="w-3.5 h-3.5" />
          <span>Real-Time Shipment Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Track Your Package Live
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          Enter your unique AWB tracking number to view instant status progression, assigned agent location, and immutable audit logs.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-xl mx-auto flex items-center gap-2 pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="e.g. TRK-2026-DEL101"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-white font-mono text-sm uppercase placeholder:normal-case placeholder:font-sans placeholder:text-slate-500 focus:border-brand-500 focus:outline-none shadow-inner"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {/* Quick Demo AWB Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400 pt-1">
          <span>Try Demo AWBs:</span>
          {['TRK-2026-DEL101', 'TRK-2026-DEL202', 'TRK-2026-DEL303'].map((demoAwb) => (
            <button
              key={demoAwb}
              type="button"
              onClick={() => {
                setSearchInput(demoAwb);
                navigate(`/track/${demoAwb}`);
                fetchTracking(demoAwb);
              }}
              className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-brand-500/50 text-slate-300 hover:text-white transition"
            >
              {demoAwb}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-5 bg-rose-950/30 border border-rose-500/30 rounded-2xl text-xs text-rose-300 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tracking Details View */}
      {order && (
        <div className="space-y-8">
          
          {/* Main Status & Stepper Card */}
          <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-xl text-white">#{order.tracking_number}</span>
                  <StatusBadge status={order.status} size="lg" />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Booked on {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })} • Attempt #{order.attempt_count}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                {order.status === 'FAILED' && (
                  <button
                    onClick={() => setRescheduleOpen(true)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs shadow-lg shadow-orange-500/20 flex items-center gap-1.5 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reschedule Attempt</span>
                  </button>
                )}
              </div>
            </div>

            {/* Visual Stepper */}
            <TrackingStepper
              currentStatus={order.status}
              failureReason={order.failure_reason}
              attemptCount={order.attempt_count}
              rescheduledDate={order.rescheduled_date}
            />
          </div>

          {/* Map & Addresses Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Live Map View */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400" />
                <span>Live Route & Agent GPS Coordinates</span>
              </h3>
              <OrderMap
                pickup={{
                  name: order.pickup_name,
                  address: order.pickup_address,
                  lat: order.pickup_lat,
                  lng: order.pickup_lng,
                }}
                drop={{
                  name: order.drop_name,
                  address: order.drop_address,
                  lat: order.drop_lat,
                  lng: order.drop_lng,
                }}
                agent={
                  order.assigned_agent
                    ? {
                        name: order.assigned_agent.user?.name,
                        lat: order.assigned_agent.current_lat,
                        lng: order.assigned_agent.current_lng,
                        status: order.assigned_agent.status,
                      }
                    : null
                }
                height="380px"
              />
            </div>

            {/* Shipment Specifications & Breakdown */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Package className="w-4 h-4 text-indigo-400" />
                <span>Shipment Specifications</span>
              </h3>

              <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-3 text-xs">
                <div className="flex justify-between text-slate-400 pb-2 border-b border-slate-800">
                  <span>Order Type:</span>
                  <span className="font-semibold text-slate-200">{order.order_type}</span>
                </div>
                <div className="flex justify-between text-slate-400 pb-2 border-b border-slate-800">
                  <span>Payment Mode:</span>
                  <span className="font-semibold text-emerald-400">{order.payment_type}</span>
                </div>
                <div className="flex justify-between text-slate-400 pb-2 border-b border-slate-800">
                  <span>Package Dimensions:</span>
                  <span className="font-mono text-slate-200 font-medium">
                    {order.length_cm} × {order.width_cm} × {order.height_cm} cm
                  </span>
                </div>
                <div className="flex justify-between text-slate-400 pb-2 border-b border-slate-800">
                  <span>Actual vs Volumetric:</span>
                  <span className="font-mono text-slate-200 font-medium">
                    {order.actual_weight_kg} kg / {order.volumetric_weight_kg} kg
                  </span>
                </div>
                <div className="flex justify-between font-bold text-brand-300 pb-2 border-b border-slate-800">
                  <span>Billed (Chargeable) Weight:</span>
                  <span className="font-mono text-white font-bold">{order.chargeable_weight_kg} kg</span>
                </div>
                <div className="flex justify-between items-center pt-1 text-sm font-bold">
                  <span className="text-slate-300">Total Billed Charge:</span>
                  <span className="text-emerald-400 font-mono text-base">₹{order.total_amount.toFixed(2)}</span>
                </div>
              </div>

              {/* Assigned Agent Contact Card */}
              {order.assigned_agent ? (
                <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center gap-3 text-xs">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">{order.assigned_agent.user?.name || 'Delivery Partner'}</p>
                    <p className="text-[11px] text-slate-400">Vehicle: {order.assigned_agent.vehicle_type || 'Motorbike'}</p>
                    <p className="text-[11px] text-amber-400 font-medium">Status: {order.assigned_agent.status}</p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400 text-center">
                  Agent auto-dispatch pending
                </div>
              )}
            </div>
          </div>

          {/* Immutable Tracking History Audit Trail */}
          <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Immutable Shipment Tracking History (Audit Trail)</span>
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              {order.tracking_history && order.tracking_history.map((item, idx) => (
                <div key={item.id || idx} className="relative group">
                  {/* Dot */}
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-slate-900 group-hover:scale-125 transition" />
                  
                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.to_status} size="sm" />
                        <span className="text-xs font-semibold text-slate-300">
                          {item.actor_name} ({item.actor_role})
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">
                        {new Date(item.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-slate-300 pl-0.5">{item.notes}</p>
                    )}

                    {item.location_lat && item.location_lng && (
                      <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 pt-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span>Coordinates: {item.location_lat.toFixed(4)}, {item.location_lng.toFixed(4)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Reschedule Modal */}
      {order && (
        <RescheduleModal
          order={order}
          isOpen={rescheduleOpen}
          onClose={() => setRescheduleOpen(false)}
          onRescheduled={(updated) => {
            setOrder(updated);
            fetchTracking(updated.tracking_number);
          }}
        />
      )}

    </div>
  );
}
