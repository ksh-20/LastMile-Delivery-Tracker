import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, Search, Filter, Truck, User, 
  MapPin, RotateCcw, AlertTriangle, CheckCircle2, 
  Sparkles, RefreshCw, X, Shield, Clock, ArrowRight 
} from 'lucide-react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function OrderManager() {
  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterStatus, setFilterStatus] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterType, setFilterType] = useState('');
  const [search, setSearch] = useState('');

  // Modals state
  const [assignModalOrder, setAssignModalOrder] = useState(null);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [overrideModalOrder, setOverrideModalOrder] = useState(null);
  const [overrideStatus, setOverrideStatus] = useState('DELIVERED');
  const [overrideNotes, setOverrideNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const fetchOrdersAndMetadata = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterZone) params.zone_id = filterZone;
      if (filterType) params.order_type = filterType;
      if (search) params.search = search;

      const [ordersRes, agentsRes, zonesRes] = await Promise.all([
        api.get('/orders', { params }),
        api.get('/agents/all'),
        api.get('/admin/zones'),
      ]);
      setOrders(ordersRes.data);
      setAgents(agentsRes.data);
      setZones(zonesRes.data);
    } catch (err) {
      console.error('Failed to load orders management:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersAndMetadata();
  }, [filterStatus, filterZone, filterType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrdersAndMetadata();
  };

  // 1-Click Auto-Assignment trigger
  const handleAutoAssign = async (orderId) => {
    try {
      setActionLoading(true);
      setActionMessage('');
      setActionError('');
      const res = await api.post(`/orders/${orderId}/auto-assign`);
      setActionMessage(`Auto-assigned #${res.data.tracking_number} to ${res.data.assigned_agent?.user?.name || 'Agent'}`);
      setTimeout(() => setActionMessage(''), 3000);
      fetchOrdersAndMetadata();
    } catch (err) {
      setActionError(err.response?.data?.detail || 'Auto-assignment failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // Manual Agent Assignment
  const handleManualAssign = async (e) => {
    e.preventDefault();
    if (!assignModalOrder || !selectedAgentId) return;
    try {
      setActionLoading(true);
      await api.post(`/orders/${assignModalOrder.id}/assign`, { agent_id: Number(selectedAgentId) });
      setAssignModalOrder(null);
      setSelectedAgentId('');
      fetchOrdersAndMetadata();
    } catch (err) {
      setActionError(err.response?.data?.detail || 'Failed to assign agent.');
    } finally {
      setActionLoading(false);
    }
  };

  // Status Override
  const handleStatusOverride = async (e) => {
    e.preventDefault();
    if (!overrideModalOrder) return;
    try {
      setActionLoading(true);
      await api.post(`/orders/${overrideModalOrder.id}/status`, {
        status: overrideStatus,
        notes: `[Admin Override]: ${overrideNotes || 'Manual status change by administrator'}`,
      });
      setOverrideModalOrder(null);
      setOverrideNotes('');
      fetchOrdersAndMetadata();
    } catch (err) {
      setActionError(err.response?.data?.detail || 'Failed to override status.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Package className="w-6 h-6 text-brand-400" />
            <span>Order Fulfillment & Dispatch Control</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor shipments, execute two-tier auto-dispatch, and override delivery states with immutable audit trails.
          </p>
        </div>

        <button
          onClick={fetchOrdersAndMetadata}
          className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionMessage}</span>
        </div>
      )}

      {actionError && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 min-w-[240px]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracking number, customer, drop address..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
            />
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="CREATED">Created</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="PICKED_UP">Picked Up</option>
            <option value="IN_TRANSIT">In Transit</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="FAILED">Failed</option>
            <option value="RESCHEDULED">Rescheduled</option>
          </select>

          {/* Zone Filter */}
          <select
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Zones</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>{z.name}</option>
            ))}
          </select>

          {/* Order Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Types (B2B / B2C)</option>
            <option value="B2C">B2C Retail</option>
            <option value="B2B">B2B Commercial</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">AWB Tracking #</th>
                <th className="py-3.5 px-4">Customer & Route</th>
                <th className="py-3.5 px-4">Billing & Weight</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Assigned Delivery Agent</th>
                <th className="py-3.5 px-4 text-right">Dispatch & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center text-slate-400">
                    <span className="w-5 h-5 border-2 border-brand-400 border-t-transparent rounded-full inline-block animate-spin mr-2" />
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center text-slate-500">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-900/50 transition">
                    <td className="py-4 px-4 font-mono font-bold text-white">
                      <Link to={`/track/${order.tracking_number}`} className="hover:text-brand-400">
                        #{order.tracking_number}
                      </Link>
                      <span className="block text-[10px] text-slate-500 font-sans font-normal mt-0.5">
                        {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>

                    <td className="py-4 px-4 space-y-1">
                      <div className="font-semibold text-slate-200">{order.customer?.name || order.pickup_name}</div>
                      <div className="text-[11px] text-slate-400">
                        From: <span className="text-slate-300">{order.pickup_pincode}</span> → To: <span className="text-slate-300">{order.drop_pincode}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 space-y-0.5">
                      <div className="font-bold text-white font-mono">₹{order.total_amount.toFixed(2)}</div>
                      <div className="text-[11px] text-slate-400">
                        {order.order_type} • {order.payment_type} • <span className="font-mono text-slate-300">{order.chargeable_weight_kg}kg</span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <StatusBadge status={order.status} size="sm" />
                      {order.status === 'FAILED' && order.failure_reason && (
                        <p className="text-[10px] text-rose-400 mt-1 line-clamp-1">
                          {order.failure_reason}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {order.assigned_agent ? (
                        <div className="space-y-0.5">
                          <p className="font-bold text-white flex items-center gap-1">
                            <Truck className="w-3 h-3 text-amber-400" />
                            <span>{order.assigned_agent.user?.name || 'Agent'}</span>
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Lat: {order.assigned_agent.current_lat?.toFixed(3)}, Lng: {order.assigned_agent.current_lng?.toFixed(3)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">No agent assigned</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right space-x-2">
                      {/* Auto Assign Button */}
                      <button
                        onClick={() => handleAutoAssign(order.id)}
                        disabled={actionLoading}
                        title="Two-Tier Auto-Assign Nearest Agent"
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-semibold text-xs transition inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Auto-Assign</span>
                      </button>

                      {/* Manual Assign Button */}
                      <button
                        onClick={() => { setAssignModalOrder(order); setSelectedAgentId(order.assigned_agent_id ? String(order.assigned_agent_id) : ''); }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition inline-flex items-center gap-1"
                      >
                        <User className="w-3 h-3" />
                        <span>Manual</span>
                      </button>

                      {/* Override Status Button */}
                      <button
                        onClick={() => { setOverrideModalOrder(order); setOverrideStatus(order.status); }}
                        className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 font-semibold text-xs transition inline-flex items-center gap-1"
                      >
                        <Shield className="w-3 h-3" />
                        <span>Override</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Assignment Modal */}
      {assignModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Manual Agent Allocation</h3>
              <button onClick={() => setAssignModalOrder(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Select an available delivery driver for order <strong>#{assignModalOrder.tracking_number}</strong>.
            </p>

            <form onSubmit={handleManualAssign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Delivery Partner</label>
                <select
                  required
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                >
                  <option value="">-- Choose an Agent --</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.user?.name} ({ag.zone_name}) - Status: {ag.status} (Active: {ag.current_active_orders}/{ag.max_capacity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAssignModalOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !selectedAgentId}
                  className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow transition disabled:opacity-50"
                >
                  {actionLoading ? 'Assigning...' : 'Assign Agent'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Status Override Modal */}
      {overrideModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-purple-400" />
                <span>Admin Status Override</span>
              </h3>
              <button onClick={() => setOverrideModalOrder(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Force override status for order <strong>#{overrideModalOrder.tracking_number}</strong>. This action will be logged in the immutable audit trail.
            </p>

            <form onSubmit={handleStatusOverride} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Order Status</label>
                <select
                  value={overrideStatus}
                  onChange={(e) => setOverrideStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                >
                  <option value="CREATED">CREATED</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="PICKED_UP">PICKED_UP</option>
                  <option value="IN_TRANSIT">IN_TRANSIT</option>
                  <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="FAILED">FAILED</option>
                  <option value="RESCHEDULED">RESCHEDULED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Justification Notes</label>
                <textarea
                  rows={2}
                  required
                  value={overrideNotes}
                  onChange={(e) => setOverrideNotes(e.target.value)}
                  placeholder="Reason for administrator override..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOverrideModalOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow transition disabled:opacity-50"
                >
                  {actionLoading ? 'Overriding...' : 'Confirm Override'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
