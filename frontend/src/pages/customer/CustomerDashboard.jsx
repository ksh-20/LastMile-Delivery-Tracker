import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, Truck, ArrowRight, RotateCcw, Clock, 
  MapPin, CheckCircle2, AlertTriangle, Plus, Search, Filter 
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import RescheduleModal from '../../components/RescheduleModal';
import QuoteCalculatorWidget from '../../components/QuoteCalculatorWidget';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFailedOrder, setSelectedFailedOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch customer orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOrderRescheduled = (updatedOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.tracking_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.drop_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.drop_address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const activeCount = orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const failedCount = orders.filter((o) => o.status === 'FAILED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1 relative z-10">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-400">Customer Portal</span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome back, {user?.name || 'Customer'} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Book shipments with dynamic zone pricing, track live deliveries on map, and reschedule failed attempts seamlessly.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 w-full sm:w-auto">
          <Link
            to="/book"
            className="flex-1 sm:flex-none px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Book Delivery</span>
          </Link>
          <Link
            to="/track"
            className="flex-1 sm:flex-none px-5 py-3 rounded-2xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-200 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <Search className="w-4 h-4" />
            <span>Track AWB</span>
          </Link>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-400 flex items-center justify-center">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">In Transit / Active</p>
            <h3 className="text-2xl font-black text-white font-mono mt-0.5">{activeCount}</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Delivered Shipments</p>
            <h3 className="text-2xl font-black text-emerald-400 font-mono mt-0.5">{deliveredCount}</h3>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Needs Attention / Failed</p>
            <h3 className="text-2xl font-black text-rose-400 font-mono mt-0.5">{failedCount}</h3>
          </div>
        </div>
      </div>

      {/* Dynamic Rate Estimator Section */}
      <QuoteCalculatorWidget />

      {/* Orders Management Table & Cards */}
      <div className="glass-card rounded-2xl border border-slate-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Package className="w-5 h-5 text-brand-400" />
              <span>My Shipments History</span>
            </h2>
            <p className="text-xs text-slate-400">View real-time status updates and delivery timelines</p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracking #, name, address..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="CREATED">Created</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
              <option value="DELIVERED">Delivered</option>
              <option value="FAILED">Failed</option>
              <option value="RESCHEDULED">Rescheduled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
            <span>Loading shipments...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Package className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No shipments found</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              You have not placed any orders matching this criteria. Click below to book your first delivery.
            </p>
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-500/20 mt-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Book Shipment</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-sm text-white tracking-wide">
                        #{order.tracking_number}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                        {order.order_type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Booked on {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">{order.payment_type}</span>
                      <span className="text-base font-bold text-white font-mono">₹{order.total_amount.toFixed(2)}</span>
                    </div>

                    {/* If failed, show Reschedule Button */}
                    {order.status === 'FAILED' && (
                      <button
                        onClick={() => setSelectedFailedOrder(order)}
                        className="px-3 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white text-xs font-bold shadow-lg shadow-orange-500/20 flex items-center gap-1.5 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reschedule</span>
                      </button>
                    )}

                    <Link
                      to={`/track/${order.tracking_number}`}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <span>Track Live</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Origin to Destination Route Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80 text-xs">
                  <div className="flex items-start gap-2 text-slate-300">
                    <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-3 h-3" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-500 block">From: {order.pickup_name}</span>
                      <p className="text-slate-300 line-clamp-1">{order.pickup_address}, {order.pickup_pincode}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-300">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-3 h-3" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-500 block">To: {order.drop_name}</span>
                      <p className="text-slate-300 line-clamp-1">{order.drop_address}, {order.drop_pincode}</p>
                    </div>
                  </div>
                </div>

                {/* Extra info: Chargeable weight & Assigned agent */}
                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/40">
                  <div className="flex items-center gap-4">
                    <span>
                      Chargeable Weight: <strong className="text-slate-200 font-mono">{order.chargeable_weight_kg} kg</strong>
                    </span>
                    <span>
                      Route: <strong className="text-slate-200">{order.is_intra_zone ? 'Intra-Zone' : 'Inter-Zone'}</strong>
                    </span>
                  </div>

                  {order.assigned_agent && (
                    <div className="flex items-center gap-1.5 text-amber-400 font-medium">
                      <Truck className="w-3.5 h-3.5" />
                      <span>Assigned Agent: {order.assigned_agent.user?.name || 'Agent'}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reschedule Modal */}
      {selectedFailedOrder && (
        <RescheduleModal
          order={selectedFailedOrder}
          isOpen={!!selectedFailedOrder}
          onClose={() => setSelectedFailedOrder(null)}
          onRescheduled={handleOrderRescheduled}
        />
      )}
    </div>
  );
}
