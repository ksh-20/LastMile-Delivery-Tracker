import React, { useState, useEffect } from 'react';
import { 
  Layers, CreditCard, Scale, Edit2, Plus, 
  Check, X, RefreshCw, AlertCircle, Sparkles, CheckCircle2 
} from 'lucide-react';
import api from '../../api/client';

export default function RateCardManager() {
  const [rateCards, setRateCards] = useState([]);
  const [codSurcharges, setCodSurcharges] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Rate Card Modal
  const [rateCardModalOpen, setRateCardModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [rateCardForm, setRateCardForm] = useState({
    order_type: 'B2C',
    is_intra_zone: true,
    base_weight_kg: 1.0,
    base_rate: 50.0,
    additional_per_kg_rate: 30.0,
    volumetric_divisor: 5000.0,
    description: '',
    is_active: true,
  });

  // Edit COD Modal
  const [codModalOpen, setCodModalOpen] = useState(false);
  const [editingCod, setEditingCod] = useState(null);
  const [codForm, setCodForm] = useState({
    order_type: 'B2C',
    flat_surcharge: 40.0,
    percentage_surcharge: 0.0,
    min_cod_fee: 40.0,
    is_active: true,
  });

  const [actionLoading, setActionLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ratesRes, codRes] = await Promise.all([
        api.get('/admin/rate-cards'),
        api.get('/admin/cod-surcharges'),
      ]);
      setRateCards(ratesRes.data);
      setCodSurcharges(codRes.data);
    } catch (err) {
      console.error('Failed to load tariff data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveRateCard = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMsg('');
    try {
      const payload = {
        ...rateCardForm,
        base_weight_kg: Number(rateCardForm.base_weight_kg),
        base_rate: Number(rateCardForm.base_rate),
        additional_per_kg_rate: Number(rateCardForm.additional_per_kg_rate),
        volumetric_divisor: Number(rateCardForm.volumetric_divisor),
      };

      if (editingCard) {
        await api.put(`/admin/rate-cards/${editingCard.id}`, payload);
      } else {
        await api.post('/admin/rate-cards', payload);
      }

      setRateCardModalOpen(false);
      setEditingCard(null);
      setSuccessMsg('Rate card configuration saved successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to save rate card.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveCod = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMsg('');
    try {
      const payload = {
        flat_surcharge: Number(codForm.flat_surcharge),
        percentage_surcharge: Number(codForm.percentage_surcharge),
        min_cod_fee: Number(codForm.min_cod_fee),
        is_active: codForm.is_active,
      };

      await api.put(`/admin/cod-surcharges/${codForm.order_type}`, payload);
      setCodModalOpen(false);
      setEditingCod(null);
      setSuccessMsg('COD surcharge configuration updated.');
      setTimeout(() => setSuccessMsg(''), 3000);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Failed to update COD surcharge.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-indigo-400" />
            <span>Dynamic Rate Cards & COD Surcharges</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Zero hardcoding. Configure base weight thresholds, incremental per-kg rates, intra/inter zone tariffs, and volumetric calculation divisors.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingCard(null);
            setRateCardForm({
              order_type: 'B2C',
              is_intra_zone: true,
              base_weight_kg: 1.0,
              base_rate: 50.0,
              additional_per_kg_rate: 30.0,
              volumetric_divisor: 5000.0,
              description: '',
              is_active: true,
            });
            setRateCardModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Rate Card</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Rate Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Active Shipping Rate Cards ({rateCards.length})
          </h2>
          <span className="text-xs text-slate-400 font-mono">Volumetric Standard: L×B×H ÷ Divisor</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rateCards.map((card) => (
            <div
              key={card.id}
              className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    card.order_type === 'B2B' ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40' : 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                  }`}>
                    {card.order_type}
                  </span>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    card.is_intra_zone ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  }`}>
                    {card.is_intra_zone ? 'Intra-Zone (Same Zone)' : 'Inter-Zone (Cross Zone)'}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setEditingCard(card);
                    setRateCardForm({
                      order_type: card.order_type,
                      is_intra_zone: card.is_intra_zone,
                      base_weight_kg: card.base_weight_kg,
                      base_rate: card.base_rate,
                      additional_per_kg_rate: card.additional_per_kg_rate,
                      volumetric_divisor: card.volumetric_divisor,
                      description: card.description || '',
                      is_active: card.is_active,
                    });
                    setRateCardModalOpen(true);
                  }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-300 font-medium">{card.description || 'Configured delivery rate card'}</p>

              {/* Matrix Breakdown */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Base Rate</span>
                  <span className="font-mono text-base font-black text-white">₹{card.base_rate.toFixed(2)}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">up to {card.base_weight_kg} kg</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Extra Rate / kg</span>
                  <span className="font-mono text-base font-black text-emerald-400">+₹{card.additional_per_kg_rate.toFixed(2)}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">per extra kg</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Volumetric Divisor</span>
                  <span className="font-mono text-base font-black text-brand-400">{card.volumetric_divisor}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">(L×B×H ÷ {card.volumetric_divisor})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* COD Surcharges Section */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-400" />
            <span>Cash on Delivery (COD) Surcharges per Order Type</span>
          </h2>
          <span className="text-xs text-slate-400">Added to order total when payment method is COD</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {codSurcharges.map((cod) => (
            <div
              key={cod.id || cod.order_type}
              className="glass-card p-6 rounded-2xl border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white uppercase tracking-wider">
                  {cod.order_type} COD Tariff Rule
                </span>
                <button
                  onClick={() => {
                    setEditingCod(cod);
                    setCodForm({
                      order_type: cod.order_type,
                      flat_surcharge: cod.flat_surcharge,
                      percentage_surcharge: cod.percentage_surcharge,
                      min_cod_fee: cod.min_cod_fee,
                      is_active: cod.is_active,
                    });
                    setCodModalOpen(true);
                  }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Flat Fee</span>
                  <span className="font-mono text-base font-black text-amber-400">₹{cod.flat_surcharge.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Percentage Fee</span>
                  <span className="font-mono text-base font-black text-white">{cod.percentage_surcharge}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Minimum Floor</span>
                  <span className="font-mono text-base font-black text-slate-300">₹{cod.min_cod_fee.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Rate Card Modal */}
      {rateCardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">{editingCard ? 'Edit Rate Card' : 'Create New Rate Card'}</h3>
              <button onClick={() => setRateCardModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveRateCard} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Order Type</label>
                  <select
                    value={rateCardForm.order_type}
                    onChange={(e) => setRateCardForm({ ...rateCardForm, order_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                  >
                    <option value="B2C">B2C</option>
                    <option value="B2B">B2B</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Route Domain</label>
                  <select
                    value={rateCardForm.is_intra_zone ? 'true' : 'false'}
                    onChange={(e) => setRateCardForm({ ...rateCardForm, is_intra_zone: e.target.value === 'true' })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                  >
                    <option value="true">Intra-Zone (Same Zone)</option>
                    <option value="false">Inter-Zone (Cross Zone)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Base Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={rateCardForm.base_weight_kg}
                    onChange={(e) => setRateCardForm({ ...rateCardForm, base_weight_kg: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Base Rate (₹)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={rateCardForm.base_rate}
                    onChange={(e) => setRateCardForm({ ...rateCardForm, base_rate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Extra Rate / kg (₹)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={rateCardForm.additional_per_kg_rate}
                    onChange={(e) => setRateCardForm({ ...rateCardForm, additional_per_kg_rate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Volumetric Weight Divisor <span className="text-slate-500 font-normal">(Default 5000)</span>
                </label>
                <input
                  type="number"
                  required
                  value={rateCardForm.volumetric_divisor}
                  onChange={(e) => setRateCardForm({ ...rateCardForm, volumetric_divisor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tariff Description</label>
                <input
                  type="text"
                  value={rateCardForm.description}
                  onChange={(e) => setRateCardForm({ ...rateCardForm, description: e.target.value })}
                  placeholder="e.g. Standard City Intra-Zone Tariff"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRateCardModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow transition disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Rate Card'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit COD Modal */}
      {codModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Configure {codForm.order_type} COD Surcharge</h3>
              <button onClick={() => setCodModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCod} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Flat Surcharge (₹)</label>
                <input
                  type="number"
                  step="1"
                  required
                  value={codForm.flat_surcharge}
                  onChange={(e) => setCodForm({ ...codForm, flat_surcharge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Percentage Surcharge (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={codForm.percentage_surcharge}
                  onChange={(e) => setCodForm({ ...codForm, percentage_surcharge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum COD Floor (₹)</label>
                <input
                  type="number"
                  step="1"
                  required
                  value={codForm.min_cod_fee}
                  onChange={(e) => setCodForm({ ...codForm, min_cod_fee: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCodModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow transition disabled:opacity-50"
                >
                  {actionLoading ? 'Updating...' : 'Save Surcharge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
