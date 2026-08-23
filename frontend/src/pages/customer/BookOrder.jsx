import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Package, MapPin, Scale, CreditCard, 
  ArrowRight, Sparkles, CheckCircle2, AlertCircle, Calculator, Globe 
} from 'lucide-react';
import api from '../../api/client';

const PAN_INDIA_PRESETS = [
  {
    name: 'Mumbai → Bengaluru (Inter-Zone B2C)',
    pName: 'Aditi Sharma',
    pPhone: '+91 9811122334',
    pAddr: 'Flat 402, High Street, Fort',
    pPin: '400001',
    pLat: 18.9322,
    pLng: 72.8347,
    dName: 'Vikram Seth',
    dPhone: '+91 9822200222',
    dAddr: '100ft Road, 4th Block, Koramangala',
    dPin: '560034',
    dLat: 12.9352,
    dLng: 77.6245,
    l: 30, w: 25, h: 15, wt: 2.0,
    oType: 'B2C', pType: 'PREPAID'
  },
  {
    name: 'Delhi → Kolkata (Inter-Zone B2B Bulk)',
    pName: 'Bharat Electronics HQ',
    pPhone: '+91 9833300333',
    pAddr: 'Block B, Connaught Place Logistics Node',
    pPin: '110001',
    pLat: 28.6304,
    pLng: 77.2177,
    dName: 'Eastern Telematics Enterprise',
    dPhone: '+91 9844400444',
    dAddr: 'Sector V, Salt Lake Electronics Complex',
    dPin: '700091',
    dLat: 22.5802,
    dLng: 88.4357,
    l: 70, w: 50, h: 40, wt: 22.0,
    oType: 'B2B', pType: 'COD'
  },
  {
    name: 'Pune → Mumbai (Intra-Zone West)',
    pName: 'Deccan Craft Studio',
    pPhone: '+91 9855500555',
    pAddr: 'FC Road, Shivajinagar',
    pPin: '411001',
    pLat: 18.5308,
    pLng: 73.8475,
    dName: 'Ananya Deshmukh',
    dPhone: '+91 9866600666',
    dAddr: 'Bandra Kurla Complex (BKC)',
    dPin: '400051',
    dLat: 19.0664,
    dLng: 72.8687,
    l: 35, w: 25, h: 15, wt: 2.5,
    oType: 'B2C', pType: 'COD'
  }
];

export default function BookOrder() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    order_type: 'B2C',
    payment_type: 'PREPAID',
    pickup_name: 'Aditi Sharma',
    pickup_phone: '+91 9811122334',
    pickup_address: 'Flat 402, High Street, Fort',
    pickup_pincode: '400001',
    pickup_lat: 18.9322,
    pickup_lng: 72.8347,
    drop_name: 'Vikram Seth',
    drop_phone: '+91 9822200222',
    drop_address: '100ft Road, 4th Block, Koramangala',
    drop_pincode: '560034',
    drop_lat: 12.9352,
    drop_lng: 77.6245,
    length_cm: 30,
    width_cm: 25,
    height_cm: 15,
    actual_weight_kg: 2.0,
  });

  const [quote, setQuote] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const refreshQuote = async () => {
    if (!form.pickup_pincode || !form.drop_pincode) return;
    try {
      setCalculating(true);
      setError('');
      const res = await api.post('/orders/quote', {
        pickup_pincode: form.pickup_pincode,
        drop_pincode: form.drop_pincode,
        length_cm: Number(form.length_cm),
        width_cm: Number(form.width_cm),
        height_cm: Number(form.height_cm),
        actual_weight_kg: Number(form.actual_weight_kg),
        order_type: form.order_type,
        payment_type: form.payment_type,
      });
      setQuote(res.data);
    } catch (err) {
      console.error('Failed to get quote:', err);
    } finally {
      setCalculating(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(refreshQuote, 300);
    return () => clearTimeout(timer);
  }, [
    form.pickup_pincode, form.drop_pincode, form.length_cm,
    form.width_cm, form.height_cm, form.actual_weight_kg,
    form.order_type, form.payment_type
  ]);

  const handleApplyPreset = (preset) => {
    setForm({
      order_type: preset.oType,
      payment_type: preset.pType,
      pickup_name: preset.pName,
      pickup_phone: preset.pPhone,
      pickup_address: preset.pAddr,
      pickup_pincode: preset.pPin,
      pickup_lat: preset.pLat,
      pickup_lng: preset.pLng,
      drop_name: preset.dName,
      drop_phone: preset.dPhone,
      drop_address: preset.dAddr,
      drop_pincode: preset.dPin,
      drop_lat: preset.dLat,
      drop_lng: preset.dLng,
      length_cm: preset.l,
      width_cm: preset.w,
      height_cm: preset.h,
      actual_weight_kg: preset.wt,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        ...form,
        length_cm: Number(form.length_cm),
        width_cm: Number(form.width_cm),
        height_cm: Number(form.height_cm),
        actual_weight_kg: Number(form.actual_weight_kg),
        pickup_lat: form.pickup_lat ? Number(form.pickup_lat) : undefined,
        pickup_lng: form.pickup_lng ? Number(form.pickup_lng) : undefined,
        drop_lat: form.drop_lat ? Number(form.drop_lat) : undefined,
        drop_lng: form.drop_lng ? Number(form.drop_lng) : undefined,
      };

      const res = await api.post('/orders', payload);
      navigate(`/track/${res.data.tracking_number}`);
    } catch (err) {
      console.error('Failed to create order:', err);
      setError(err.response?.data?.detail || 'Failed to create shipment. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Package className="w-7 h-7 text-brand-400" />
            <span>Book Pan-India Delivery</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Nationwide zone detection, volumetric billing <span className="text-brand-300 font-mono">(L×B×H ÷ 5000)</span>, and automated nearest driver dispatch.
          </p>
        </div>

        {/* Quick Fill Presets */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-indigo-400" /> Quick Fill:
          </span>
          {PAN_INDIA_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-brand-500/50 text-slate-300 hover:text-white text-xs transition"
            >
              {p.name.split('(')[0]}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs text-rose-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Input Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Order & Payment Type Selectors */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-400" />
              1. Shipment Profile & Payment Mode
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Order Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, order_type: 'B2C' })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition ${
                      form.order_type === 'B2C'
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
                    }`}
                  >
                    B2C (Retail)
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, order_type: 'B2B' })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition ${
                      form.order_type === 'B2B'
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
                    }`}
                  >
                    B2B (Commercial Bulk)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, payment_type: 'PREPAID' })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      form.payment_type === 'PREPAID'
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Prepaid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, payment_type: 'COD' })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      form.payment_type === 'COD'
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20'
                        : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>COD (+ Surcharge)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Pickup Address Card */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                2. Pickup Origin Details (India)
              </h2>
              {quote && (
                <span className="text-[10px] uppercase font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/30">
                  {quote.pickup_zone_name}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Sender / Contact Name</label>
                <input
                  type="text"
                  required
                  value={form.pickup_name}
                  onChange={(e) => setForm({ ...form, pickup_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Sender Phone</label>
                <input
                  type="text"
                  required
                  value={form.pickup_phone}
                  onChange={(e) => setForm({ ...form, pickup_phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1">Pickup Address</label>
                <textarea
                  rows={2}
                  required
                  value={form.pickup_address}
                  onChange={(e) => setForm({ ...form, pickup_address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Pickup Pincode (6 digits)</label>
                <input
                  type="text"
                  required
                  value={form.pickup_pincode}
                  onChange={(e) => setForm({ ...form, pickup_pincode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Lat (Optional)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.pickup_lat}
                    onChange={(e) => setForm({ ...form, pickup_lat: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-[11px] font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Lng (Optional)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.pickup_lng}
                    onChange={(e) => setForm({ ...form, pickup_lng: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-[11px] font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Drop Address Card */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                3. Delivery Destination Details (India)
              </h2>
              {quote && (
                <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  {quote.drop_zone_name}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={form.drop_name}
                  onChange={(e) => setForm({ ...form, drop_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Recipient Phone</label>
                <input
                  type="text"
                  required
                  value={form.drop_phone}
                  onChange={(e) => setForm({ ...form, drop_phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1">Delivery Street Address</label>
                <textarea
                  rows={2}
                  required
                  value={form.drop_address}
                  onChange={(e) => setForm({ ...form, drop_address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Delivery Pincode (6 digits)</label>
                <input
                  type="text"
                  required
                  value={form.drop_pincode}
                  onChange={(e) => setForm({ ...form, drop_pincode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Lat (Optional)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.drop_lat}
                    onChange={(e) => setForm({ ...form, drop_lat: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-[11px] font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Lng (Optional)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={form.drop_lng}
                    onChange={(e) => setForm({ ...form, drop_lng: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-[11px] font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dimensions & Weight */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              4. Package Dimensions & Weight
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Length (cm)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.length_cm}
                  onChange={(e) => setForm({ ...form, length_cm: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Width (cm)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.width_cm}
                  onChange={(e) => setForm({ ...form, width_cm: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Height (cm)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.height_cm}
                  onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Actual Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={form.actual_weight_kg}
                  onChange={(e) => setForm({ ...form, actual_weight_kg: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Price Summary & Confirmation Box */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-slate-800 shadow-2xl sticky top-24 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center justify-between">
              <span>Order Tariff Summary</span>
              <span className="text-[10px] text-brand-400 font-mono">Real-Time Tariff</span>
            </h3>

            {calculating ? (
              <div className="py-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
                <span>Computing zone rate card...</span>
              </div>
            ) : quote ? (
              <div className="space-y-3.5">
                
                {/* Zone Match Badge */}
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Zone Route:</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      quote.is_intra_zone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'
                    }`}>
                      {quote.is_intra_zone ? 'Intra-Zone (Same Zone)' : 'Inter-Zone (Cross Zone)'}
                    </span>
                  </div>
                  <p className="text-slate-200 font-semibold mt-1">
                    {quote.pickup_zone_name} → {quote.drop_zone_name}
                  </p>
                </div>

                {/* Weight Comparison */}
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Volumetric Weight:</span>
                    <span className="font-mono text-slate-200 font-semibold">{quote.volumetric_weight_kg} kg</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Actual Weight:</span>
                    <span className="font-mono text-slate-200 font-semibold">{quote.actual_weight_kg} kg</span>
                  </div>
                  <div className="flex justify-between text-brand-300 font-bold pt-1 border-t border-slate-800">
                    <span>Chargeable Weight:</span>
                    <span className="font-mono text-white font-bold">{quote.chargeable_weight_kg} kg</span>
                  </div>
                  <p className="text-[10px] text-slate-500 italic mt-0.5">{quote.volumetric_formula}</p>
                </div>

                {/* Rate Card Applied */}
                <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="font-semibold text-slate-300">Rate Card: </span>
                  {quote.rate_card_summary}
                </div>

                {/* Breakdown Lines */}
                <div className="space-y-1.5 text-xs pt-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Base Shipping:</span>
                    <span className="font-mono text-slate-200">₹{quote.base_shipping_charge.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Extra Weight Charge:</span>
                    <span className="font-mono text-slate-200">₹{quote.weight_surcharge.toFixed(2)}</span>
                  </div>
                  {quote.cod_surcharge > 0 && (
                    <div className="flex justify-between text-amber-400 font-medium">
                      <span>COD Surcharge:</span>
                      <span className="font-mono">₹{quote.cod_surcharge.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Grand Total */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Delivery Fee</span>
                    <div className="text-3xl font-black text-emerald-400 font-mono mt-0.5">
                      ₹{quote.total_amount.toFixed(2)}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 font-semibold px-2.5 py-1 bg-slate-800 rounded-lg">
                    {form.payment_type}
                  </span>
                </div>

                {/* Submit Booking CTA */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-600 via-brand-500 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50 mt-4"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating Order & Dispatching Agent...</span>
                    </span>
                  ) : (
                    <>
                      <span>Confirm & Book Shipment</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-slate-400 text-center">
                  Charges calculated before confirmation. Instant agent auto-assignment triggered upon creation.
                </p>
              </div>
            ) : null}
          </div>
        </div>

      </form>
    </div>
  );
}
