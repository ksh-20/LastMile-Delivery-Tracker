import React, { useState, useEffect } from 'react';
import { 
  Truck, Navigation, Package, CheckCircle2, AlertTriangle, 
  MapPin, Phone, User, RefreshCw, Clock, ArrowRight, X, AlertCircle 
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import LiveGpsSimulator from '../../components/LiveGpsSimulator';
import OrderMap from '../../components/OrderMap';

export default function AgentPortal() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Status update modal state
  const [statusModalOrder, setStatusModalOrder] = useState(null);
  const [targetStatus, setTargetStatus] = useState('DELIVERED');
  const [failureReason, setFailureReason] = useState('Customer unavailable / Door locked');
  const [statusNotes, setStatusNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAgentData = async () => {
    try {
      setLoading(true);
      const [profRes, delivRes] = await Promise.all([
        api.get('/agents/me'),
        api.get('/agents/me/deliveries'),
      ]);
      setProfile(profRes.data);
      setDeliveries(delivRes.data);
      if (delivRes.data.length > 0 && !selectedOrder) {
        setSelectedOrder(delivRes.data[0]);
      }
    } catch (err) {
      console.error('Failed to load agent portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentData();
  }, []);

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusModalOrder) return;
    setUpdating(true);
    setErrorMsg('');

    try {
      const payload = {
        status: targetStatus,
        notes: statusNotes.trim() || undefined,
        failure_reason: targetStatus === 'FAILED' ? failureReason : undefined,
        current_lat: profile?.current_lat,
        current_lng: profile?.current_lng,
      };

      const res = await api.post(`/orders/${statusModalOrder.id}/status`, payload);
      
      // Update state
      setStatusModalOrder(null);
      setStatusNotes('');
      fetchAgentData();
    } catch (err) {
      console.error('Failed to update order status:', err);
      setErrorMsg(err.response?.data?.detail || 'Failed to update order status.');
    } finally {
      setUpdating(false);
    }
  };

  const openStatusModal = (order, status) => {
    setStatusModalOrder(order);
    setTargetStatus(status);
    setStatusNotes('');
    setErrorMsg('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Agent Header & KPI Summary */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">On-Field Delivery Partner</span>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              Zone: {profile?.zone_name || 'Delhi Metro'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Delivery Portal: {user?.name} 🛵
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Broadcasting live GPS coordinates, handling pickups, in-transit route updates, and deliveries.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-700/80 text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Active Deliveries</span>
            <span className="text-xl font-black text-amber-400 font-mono">
              {deliveries.length} / {profile?.max_capacity || 6}
            </span>
          </div>
          <button
            onClick={fetchAgentData}
            title="Refresh Deliveries"
            className="p-3 rounded-2xl bg-slate-900 border border-slate-700 hover:border-amber-500/40 text-slate-300 hover:text-white transition"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Real-time GPS Broadcaster & Movement Simulator */}
      <LiveGpsSimulator
        initialLat={profile?.current_lat || 28.6310}
        initialLng={profile?.current_lng || 77.2180}
        onLocationUpdated={(updatedProfile) => {
          setProfile(updatedProfile);
        }}
      />

      {/* Deliveries Queue and Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Assigned Delivery Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-400" />
              <span>Assigned Delivery Queue ({deliveries.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Sorted by pickup priority</span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span>Loading delivery queue...</span>
            </div>
          ) : deliveries.length === 0 ? (
            <div className="p-12 glass-card rounded-2xl border border-slate-800 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-sm font-bold text-white">All Clear! No Active Deliveries</h3>
              <p className="text-xs text-slate-400">
                You have completed all assigned tasks. New orders in your zone will be auto-assigned to you.
              </p>
            </div>
          ) : (
            deliveries.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`glass-card p-5 rounded-2xl border transition-all cursor-pointer space-y-4 ${
                    isSelected ? 'border-amber-500/60 bg-slate-850/90 shadow-xl' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-sm text-white">#{order.tracking_number}</span>
                      <StatusBadge status={order.status} size="sm" />
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {order.payment_type} (₹{order.total_amount.toFixed(2)})
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      Chargeable: <strong className="text-slate-200 font-mono">{order.chargeable_weight_kg} kg</strong>
                    </span>
                  </div>

                  {/* Pickup and Drop summaries */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-900/80 p-3 rounded-xl border border-slate-800/80">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-blue-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Pickup Origin
                      </span>
                      <p className="font-semibold text-slate-200">{order.pickup_name} ({order.pickup_phone})</p>
                      <p className="text-slate-400 line-clamp-1">{order.pickup_address}, {order.pickup_pincode}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Drop Destination
                      </span>
                      <p className="font-semibold text-slate-200">{order.drop_name} ({order.drop_phone})</p>
                      <p className="text-slate-400 line-clamp-1">{order.drop_address}, {order.drop_pincode}</p>
                    </div>
                  </div>

                  {/* Status Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                    {order.status === 'ASSIGNED' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); openStatusModal(order, 'PICKED_UP'); }}
                        className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow transition"
                      >
                        Confirm Picked Up
                      </button>
                    )}

                    {['ASSIGNED', 'PICKED_UP'].includes(order.status) && (
                      <button
                        onClick={(e) => { e.stopPropagation(); openStatusModal(order, 'IN_TRANSIT'); }}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow transition"
                      >
                        Set In Transit
                      </button>
                    )}

                    {['PICKED_UP', 'IN_TRANSIT'].includes(order.status) && (
                      <button
                        onClick={(e) => { e.stopPropagation(); openStatusModal(order, 'OUT_FOR_DELIVERY'); }}
                        className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow transition"
                      >
                        Out for Delivery
                      </button>
                    )}

                    {['OUT_FOR_DELIVERY', 'IN_TRANSIT'].includes(order.status) && (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); openStatusModal(order, 'DELIVERED'); }}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Delivered</span>
                        </button>

                        <button
                          onClick={(e) => { e.stopPropagation(); openStatusModal(order, 'FAILED'); }}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/40 text-xs font-bold transition flex items-center gap-1"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Report Failed</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Selected Delivery Route Map */}
        <div>
          <div className="glass-card p-5 rounded-2xl border border-slate-800 sticky top-24 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-amber-400" />
                <span>Live Route Visualizer</span>
              </h3>
              {selectedOrder && (
                <span className="text-xs font-mono text-slate-400">#{selectedOrder.tracking_number}</span>
              )}
            </div>

            {selectedOrder ? (
              <div className="space-y-4">
                <OrderMap
                  pickup={{
                    name: selectedOrder.pickup_name,
                    address: selectedOrder.pickup_address,
                    lat: selectedOrder.pickup_lat,
                    lng: selectedOrder.pickup_lng,
                  }}
                  drop={{
                    name: selectedOrder.drop_name,
                    address: selectedOrder.drop_address,
                    lat: selectedOrder.drop_lat,
                    lng: selectedOrder.drop_lng,
                  }}
                  agent={{
                    name: user?.name,
                    lat: profile?.current_lat,
                    lng: profile?.current_lng,
                    status: profile?.status,
                  }}
                  height="340px"
                />

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Sender Phone:</span>
                    <a href={`tel:${selectedOrder.pickup_phone}`} className="text-brand-400 font-semibold">{selectedOrder.pickup_phone}</a>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Recipient Phone:</span>
                    <a href={`tel:${selectedOrder.drop_phone}`} className="text-emerald-400 font-semibold">{selectedOrder.drop_phone}</a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-500 text-xs">
                Select a shipment to preview interactive route map.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Status Update Modal */}
      {statusModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">Update Delivery Status</h3>
                <p className="text-xs text-slate-400">Order #{statusModalOrder.tracking_number}</p>
              </div>
              <button
                onClick={() => setStatusModalOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleStatusSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Status</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                >
                  <option value="PICKED_UP">PICKED_UP (Package Collected)</option>
                  <option value="IN_TRANSIT">IN_TRANSIT (On Route to Destination Hub)</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY (Arriving with Customer Today)</option>
                  <option value="DELIVERED">DELIVERED (Handover Successful)</option>
                  <option value="FAILED">FAILED (Attempt Unsuccessful)</option>
                </select>
              </div>

              {/* If status is FAILED, require failure reason */}
              {targetStatus === 'FAILED' && (
                <div>
                  <label className="block text-xs font-semibold text-rose-300 mb-1">Reason for Failure</label>
                  <select
                    value={failureReason}
                    onChange={(e) => setFailureReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-rose-950/40 border border-rose-500/50 text-white text-xs focus:outline-none"
                  >
                    <option value="Customer unavailable / Door locked">Customer unavailable / Door locked</option>
                    <option value="Customer unreachable via phone">Customer unreachable via phone</option>
                    <option value="Incorrect / Incomplete delivery address">Incorrect / Incomplete delivery address</option>
                    <option value="Customer requested future date delivery">Customer requested future date delivery</option>
                    <option value="Customer refused delivery">Customer refused delivery</option>
                    <option value="Cash / Payment not ready (COD)">Cash / Payment not ready (COD)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Status Notes / Proof (Optional)</label>
                <textarea
                  rows={2}
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  placeholder="e.g., Handed over to security guard / Called 3 times no answer..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-brand-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setStatusModalOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-lg transition disabled:opacity-50 ${
                    targetStatus === 'FAILED'
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                      : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                  }`}
                >
                  {updating ? 'Updating...' : `Confirm ${targetStatus}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
