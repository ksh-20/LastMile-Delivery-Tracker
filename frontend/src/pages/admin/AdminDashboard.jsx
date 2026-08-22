import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, TrendingUp, Package, Truck, 
  CheckCircle2, AlertTriangle, RotateCcw, Users, 
  MapPin, Layers, DollarSign, Activity, RefreshCw, ArrowRight 
} from 'lucide-react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const [kpis, setKpis] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [kpiRes, ordersRes] = await Promise.all([
        api.get('/admin/kpis'),
        api.get('/orders?limit=6'),
      ]);
      setKpis(kpiRes.data);
      setRecentOrders(ordersRes.data);
    } catch (err) {
      console.error('Failed to load admin KPIs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Admin Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Headquarters Control Center</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">Live Logistics Ops</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Logistics Executive Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time delivery fulfillment analytics, dynamic pricing matrix, and intelligent auto-dispatch overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/orders"
            className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-lg shadow-brand-500/20 flex items-center gap-2 transition"
          >
            <Package className="w-4 h-4" />
            <span>Manage Orders</span>
          </Link>
          <Link
            to="/admin/map"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-200 hover:text-white font-semibold text-xs flex items-center gap-2 transition"
          >
            <Truck className="w-4 h-4 text-amber-400" />
            <span>Live Fleet Radar</span>
          </Link>
          <button
            onClick={fetchDashboardData}
            title="Refresh Metrics"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-brand-500/40 text-slate-300 hover:text-white transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Revenue */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Delivered Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            ₹{kpis ? kpis.total_revenue.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}
          </div>
          <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{kpis?.delivered_orders || 0} completed shipments</span>
          </p>
        </div>

        {/* Active Deliveries */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">In-Flight Deliveries</span>
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-400 flex items-center justify-center border border-brand-500/20">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            {kpis ? kpis.active_deliveries : 0}
          </div>
          <p className="text-[11px] text-brand-300 font-medium">
            {kpis ? `${kpis.total_orders} total orders recorded` : ''}
          </p>
        </div>

        {/* Delivery Success Rate */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Fulfillment Success Rate</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            {kpis ? `${kpis.success_rate_percentage}%` : '100%'}
          </div>
          <p className="text-[11px] text-slate-400">
            {kpis?.failed_deliveries || 0} failed / {kpis?.rescheduled_orders || 0} rescheduled
          </p>
        </div>

        {/* Active Agent Fleet */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Agent Fleet</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            {kpis ? `${kpis.available_agents} / ${kpis.total_agents}` : '0 / 0'}
          </div>
          <p className="text-[11px] text-amber-400 font-medium">
            Online & available for dispatch
          </p>
        </div>
      </div>

      {/* Quick Nav Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/zones"
          className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-brand-500/40 transition group space-y-2"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center group-hover:scale-110 transition">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-white">Zone & Pincode Matrix</h3>
          <p className="text-xs text-slate-400">
            Define logistics zones, assign serviceable area pincodes, and set center coordinates.
          </p>
        </Link>

        <Link
          to="/admin/rate-cards"
          className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-indigo-500/40 transition group space-y-2"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-white">Tariff Cards & COD Rules</h3>
          <p className="text-xs text-slate-400">
            Configure B2B and B2C base rates, volumetric divisor (5000), intra/inter multipliers, and COD fee rules.
          </p>
        </Link>

        <Link
          to="/admin/map"
          className="glass-card p-5 rounded-2xl border border-slate-800 hover:border-amber-500/40 transition group space-y-2"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center group-hover:scale-110 transition">
            <Truck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-sm text-white">Real-Time Fleet Map</h3>
          <p className="text-xs text-slate-400">
            View live GPS locations, capacity loads, and dispatch statuses of all field delivery partners.
          </p>
        </Link>
      </div>

      {/* Recent Orders Overview */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Package className="w-4 h-4 text-brand-400" />
              <span>Recent Delivery Orders</span>
            </h2>
            <p className="text-xs text-slate-400">Latest shipments moving through the network</p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-1"
          >
            <span>View All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">AWB #</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Origin → Destination</th>
                <th className="py-3 px-3">Type & Mode</th>
                <th className="py-3 px-3">Total Fee</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Agent</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-900/50 transition">
                  <td className="py-3 px-3 font-mono font-bold text-white">#{order.tracking_number}</td>
                  <td className="py-3 px-3 text-slate-300">{order.customer?.name || order.pickup_name}</td>
                  <td className="py-3 px-3 text-slate-400">
                    {order.pickup_pincode} → {order.drop_pincode}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold mr-1.5">
                      {order.order_type}
                    </span>
                    <span className="text-slate-400">{order.payment_type}</span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-white">₹{order.total_amount.toFixed(2)}</td>
                  <td className="py-3 px-3">
                    <StatusBadge status={order.status} size="sm" />
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    {order.assigned_agent?.user?.name || (
                      <span className="text-slate-500 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <Link
                      to={`/track/${order.tracking_number}`}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-brand-400 hover:text-brand-300 font-semibold transition"
                    >
                      Track
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
