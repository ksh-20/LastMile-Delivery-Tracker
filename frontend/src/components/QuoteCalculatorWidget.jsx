import React, { useState, useEffect } from 'react';
import { Calculator, ArrowRight, Package, Scale, CreditCard, Sparkles, CheckCircle2, MapPin } from 'lucide-react';
import api from '../api/client';

const SAMPLE_INDIA_ROUTES = [
  { label: 'Mumbai → Bengaluru (Inter-Zone)', pPin: '400001', dPin: '560001' },
  { label: 'Delhi → Kolkata (Inter-Zone)', pPin: '110001', dPin: '700001' },
  { label: 'Pune → Mumbai (Intra-Zone West)', pPin: '411001', dPin: '400051' },
  { label: 'Chennai → Hyderabad (Inter-Zone)', pPin: '600001', dPin: '500081' },
];

export default function QuoteCalculatorWidget({ onApplyQuote, initialValues }) {
  const [form, setForm] = useState({
    pickup_pincode: initialValues?.pickup_pincode || '400001',
    drop_pincode: initialValues?.drop_pincode || '560001',
    length_cm: initialValues?.length_cm || 30,
    width_cm: initialValues?.width_cm || 20,
    height_cm: initialValues?.height_cm || 15,
    actual_weight_kg: initialValues?.actual_weight_kg || 1.5,
    order_type: initialValues?.order_type || 'B2C',
    payment_type: initialValues?.payment_type || 'PREPAID',
  });

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchQuote = async () => {
    if (!form.pickup_pincode || !form.drop_pincode) return;
    try {
      setLoading(true);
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
      console.error('Quote calculation error:', err);
      setError(err.response?.data?.detail || 'Failed to calculate rate quote.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuote();
    }, 300);
    return () => clearTimeout(timer);
  }, [form]);

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-700/80 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center border border-brand-500/30">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Pan-India Dynamic Rate Calculator</h3>
            <p className="text-xs text-slate-400">Volumetric weight & nationwide zone tariff engine</p>
          </div>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-300 border border-brand-500/30 self-start sm:self-auto">
          All India Pincodes
        </span>
      </div>

      {/* Preset Route Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
        <span className="text-[11px] font-semibold text-slate-300">Quick Test Routes:</span>
        {SAMPLE_INDIA_ROUTES.map((r) => (
          <button
            key={r.label}
            type="button"
            onClick={() => setForm({ ...form, pickup_pincode: r.pPin, drop_pincode: r.dPin })}
            className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-brand-500/40 text-slate-300 hover:text-white transition"
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Parameters */}
        <div className="space-y-3.5">
          {/* Pincodes */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Pickup Pincode (India)
              </label>
              <input
                type="text"
                value={form.pickup_pincode}
                onChange={(e) => setForm({ ...form, pickup_pincode: e.target.value })}
                placeholder="e.g. 400001"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Drop Pincode (India)
              </label>
              <input
                type="text"
                value={form.drop_pincode}
                onChange={(e) => setForm({ ...form, drop_pincode: e.target.value })}
                placeholder="e.g. 560001"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Package Dimensions (L x B x H) */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Dimensions (L × W × H in cm)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                value={form.length_cm}
                onChange={(e) => setForm({ ...form, length_cm: e.target.value })}
                placeholder="Length"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs text-center font-mono focus:border-brand-500 focus:outline-none"
              />
              <input
                type="number"
                min="1"
                value={form.width_cm}
                onChange={(e) => setForm({ ...form, width_cm: e.target.value })}
                placeholder="Width"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs text-center font-mono focus:border-brand-500 focus:outline-none"
              />
              <input
                type="number"
                min="1"
                value={form.height_cm}
                onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                placeholder="Height"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs text-center font-mono focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Actual Weight & Order Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Actual Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={form.actual_weight_kg}
                onChange={(e) => setForm({ ...form, actual_weight_kg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Order Type
              </label>
              <select
                value={form.order_type}
                onChange={(e) => setForm({ ...form, order_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
              >
                <option value="B2C">B2C Retail</option>
                <option value="B2B">B2B Commercial</option>
              </select>
            </div>
          </div>

          {/* Payment Type */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Payment Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, payment_type: 'PREPAID' })}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  form.payment_type === 'PREPAID'
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Prepaid (No COD Fee)</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, payment_type: 'COD' })}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  form.payment_type === 'COD'
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 font-bold'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Cash on Delivery</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Calculation Output Card */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4.5 flex flex-col justify-between">
          {loading ? (
            <div className="h-full flex items-center justify-center py-12 text-slate-400 text-xs gap-2">
              <span className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
              <span>Calculating dynamic tariff across India...</span>
            </div>
          ) : quote ? (
            <div className="space-y-3">
              {/* Zone Detection Badge */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Zone Routing:</span>
                  <div className="font-semibold text-slate-200 mt-0.5">
                    {quote.pickup_zone_name} → {quote.drop_zone_name}
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${quote.is_intra_zone ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'}`}>
                  {quote.is_intra_zone ? 'Intra-Zone (Same Zone)' : 'Inter-Zone (Cross Zone)'}
                </span>
              </div>

              {/* Volumetric Weight Formula Explainer */}
              <div className="p-2.5 rounded-lg bg-slate-850 border border-slate-800 text-[11px] space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Volumetric Weight:</span>
                  <span className="font-mono text-slate-300 font-semibold">{quote.volumetric_weight_kg} kg</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Actual Weight:</span>
                  <span className="font-mono text-slate-300 font-semibold">{quote.actual_weight_kg} kg</span>
                </div>
                <div className="flex justify-between font-bold text-brand-300 pt-1 border-t border-slate-700/60">
                  <span>Billable (Chargeable) Weight:</span>
                  <span className="font-mono text-white">{quote.chargeable_weight_kg} kg</span>
                </div>
                <p className="text-[10px] text-slate-400 italic">
                  Formula: {quote.volumetric_formula} (Max of actual vs volumetric)
                </p>
              </div>

              {/* Fee Breakdown */}
              <div className="space-y-1.5 text-xs text-slate-300 pt-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Base Shipping Charge:</span>
                  <span className="font-mono font-medium text-slate-200">₹{quote.base_shipping_charge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Extra Weight Surcharge:</span>
                  <span className="font-mono font-medium text-slate-200">₹{quote.weight_surcharge.toFixed(2)}</span>
                </div>
                {quote.cod_surcharge > 0 && (
                  <div className="flex justify-between text-amber-400">
                    <span>COD Surcharge ({form.order_type}):</span>
                    <span className="font-mono font-medium">₹{quote.cod_surcharge.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Total Amount Pill */}
              <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Total Estimated Cost</span>
                  <div className="text-2xl font-black text-emerald-400 font-mono mt-0.5">
                    ₹{quote.total_amount.toFixed(2)}
                  </div>
                </div>
                {onApplyQuote && (
                  <button
                    type="button"
                    onClick={() => onApplyQuote({ ...form, ...quote })}
                    className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-lg shadow-brand-500/20 flex items-center gap-1.5 transition"
                  >
                    <span>Use in Booking</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500 text-xs">
              Enter pickup & drop pincodes to view instant rate breakdown.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
