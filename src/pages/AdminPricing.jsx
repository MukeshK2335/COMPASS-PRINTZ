import { useState, useEffect, useMemo } from 'react';
import { 
  IndianRupee, 
  Tag, 
  Save, 
  RefreshCw, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle,
  Calculator,
  Sparkles,
  FileText,
  Copy,
  MonitorPlay,
  ShieldAlert,
  Code2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  DEFAULT_PRICING, 
  SUPPORTED_PAPER_SIZES, 
  SUPPORTED_PRINT_TYPES, 
  getPricingConfig, 
  updatePricingConfig,
  calculatePrice 
} from '../firebaseService';

const clonePricing = (p) => JSON.parse(JSON.stringify(p));
const isSamePricing = (a, b) => JSON.stringify({...a, updatedAt: undefined}) === JSON.stringify({...b, updatedAt: undefined});

const AdminPricing = () => {
  const [pricing, setPricing] = useState(clonePricing(DEFAULT_PRICING));
  const [originalPricing, setOriginalPricing] = useState(clonePricing(DEFAULT_PRICING));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [showRulesFix, setShowRulesFix] = useState(false);

  const isPermissionError = (errMsg) => {
    if (!errMsg) return false;
    const s = String(errMsg).toLowerCase();
    return (
      s.includes('permission') ||
      s.includes('insufficient') ||
      s.includes('missing or') ||
      s.includes('unauthorized') ||
      s.includes('denied') ||
      s.includes('permission-denied') ||
      s.includes('permission_denied')
    );
  };

  const [demoPages, setDemoPages] = useState(10);
  const [demoCopies, setDemoCopies] = useState(2);
  const [demoSize, setDemoSize] = useState('A4');
  const [demoType, setDemoType] = useState('Black & White');

  const dirty = useMemo(() => !isSamePricing(pricing, originalPricing), [pricing, originalPricing]);

  const loadPricing = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await getPricingConfig();
      const p = clonePricing(result.pricing || DEFAULT_PRICING);
      setPricing(p);
      setOriginalPricing(p);
    } catch (e) {
      console.error('[AdminPricing] load error:', e);
      setLoadError(e.message || 'Failed to load pricing. Using defaults.');
      const p = clonePricing(DEFAULT_PRICING);
      setPricing(p);
      setOriginalPricing(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPricing();
  }, []);

  const handleChange = (size, type, value) => {
    setSaveError(null);
    setSaveSuccess(false);
    const raw = (value === '' || value === null || value === undefined) ? '' : String(value).replace(/[^0-9.]/g, '');
    setPricing(prev => ({
      ...prev,
      [size]: {
        ...prev[size],
        [type]: (raw === '' ? 0 : Number(raw))
      }
    }));
  };

  const resetChanges = () => {
    setPricing(clonePricing(originalPricing));
    setSaveError(null);
    setSaveSuccess(false);
  };

  const resetToDefaults = async () => {
    if (!window.confirm('Reset all paper size & color prices back to the original defaults?')) return;
    const def = clonePricing(DEFAULT_PRICING);
    setPricing(def);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      setSaving(true);
      const res = await updatePricingConfig(def);
      setOriginalPricing(clonePricing(res.pricing || def));
      setSaveSuccess(true);
      setLastSavedAt(new Date());
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (e) {
      setSaveError(e.message || 'Failed to reset to defaults');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaveError(null);
    setSaveSuccess(false);
    try {
      setSaving(true);
      const res = await updatePricingConfig(pricing);
      setOriginalPricing(clonePricing(res.pricing || pricing));
      setSaveSuccess(true);
      setLastSavedAt(new Date());
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (e) {
      console.error('[AdminPricing] save error:', e);
      setSaveError(e.message || 'Failed to save pricing');
    } finally {
      setSaving(false);
    }
  };

  const sampleRows = useMemo(() => {
    return [
      { size: 'A4', type: 'Black & White', title: 'A4 Report (B&W)', pages: 20, copies: 1 },
      { size: 'A4', type: 'Color', title: 'A4 Brochure (Color)', pages: 8, copies: 5 },
      { size: 'A3', type: 'Black & White', title: 'A3 Blueprint (B&W)', pages: 4, copies: 2 },
      { size: 'A3', type: 'Color', title: 'A3 Poster (Color)', pages: 1, copies: 10 },
      { size: 'A2', type: 'Color', title: 'A2 Large Poster', pages: 1, copies: 5 }
    ].map(r => ({
      ...r,
      perPage: pricing[r.size]?.[r.type] ?? 0,
      total: calculatePrice(r.size, r.type, r.pages, r.copies, pricing)
    }));
  }, [pricing]);

  const demoTotal = useMemo(
    () => calculatePrice(demoSize, demoType, demoPages, demoCopies, pricing),
    [demoSize, demoType, demoPages, demoCopies, pricing]
  );

  const demoPerPage = useMemo(() => pricing[demoSize]?.[demoType] ?? 0, [demoSize, demoType, pricing]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-3.5 rounded-2xl bg-secondary/10 text-secondary shadow-sm">
              <Tag className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-primary tracking-tight">Pricing Configuration</h1>
              <p className="text-sm font-bold text-gray-400 mt-1">
                Set per-page price for each paper size and print type. Changes are reflected immediately when customers place new orders.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center flex-wrap gap-3">
          <button
            onClick={loadPricing}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border border-gray-200 font-black text-sm text-gray-600 hover:text-primary hover:border-secondary transition-all shadow-sm disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button
            onClick={resetToDefaults}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border border-red-200 font-black text-sm text-red-500 hover:bg-red-50 transition-all shadow-sm disabled:opacity-60"
          >
            <RefreshCw className="w-4 h-4" />
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={!dirty || saving || loading}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-secondary text-primary font-black text-sm shadow-lg shadow-secondary/20 hover:shadow-xl hover:shadow-secondary/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-stretch">
        {loadError && (
          <div className="flex-1 inline-flex items-start gap-3 px-5 py-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-600">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-sm uppercase tracking-widest mb-0.5">Load error</p>
              <p className="text-sm font-bold">{loadError}</p>
            </div>
          </div>
        )}
        {saveError && (
          <div className="flex-1 inline-flex items-start gap-3 px-5 py-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-600">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-sm uppercase tracking-widest mb-0.5">Save error</p>
              <p className="text-sm font-bold">{saveError}</p>
            </div>
          </div>
        )}
        {saveSuccess && !saveError && (
          <div className="flex-1 inline-flex items-start gap-3 px-5 py-4 rounded-2xl bg-green-500/5 border border-green-500/20 text-green-600">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-sm uppercase tracking-widest mb-0.5">Saved successfully</p>
              <p className="text-sm font-bold">
                New prices are now live for all new orders.{lastSavedAt && ` (${lastSavedAt.toLocaleTimeString()})`}
              </p>
            </div>
          </div>
        )}
        {dirty && !saveError && !saveSuccess && (
          <div className="flex-1 inline-flex items-start gap-3 px-5 py-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-amber-700">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-sm uppercase tracking-widest mb-0.5">Unsaved changes</p>
              <p className="text-sm font-bold">
                You have edited prices. Click <span className="underline">Save Changes</span> to apply them.
              </p>
            </div>
          </div>
        )}
        {!dirty && !loadError && !saveError && !saveSuccess && lastSavedAt && (
          <div className="flex-1 inline-flex items-start gap-3 px-5 py-4 rounded-2xl bg-gray-50 border border-gray-200 text-gray-600">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-secondary" />
            <div>
              <p className="font-black text-sm uppercase tracking-widest mb-0.5">All saved</p>
              <p className="text-sm font-bold">Prices last saved at {lastSavedAt.toLocaleTimeString()}.</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
        <div className="xl:col-span-3">
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary text-secondary">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-black text-primary tracking-tight text-xl">Per-Page Prices (₹)</h2>
                  <p className="text-xs font-bold text-gray-400 mt-0.5">Enter price per printed page in Indian Rupees</p>
                </div>
              </div>
              {dirty && (
                <button
                  onClick={resetChanges}
                  disabled={saving}
                  className="text-xs font-black uppercase tracking-widest text-gray-400 hover:text-primary px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all"
                >
                  Revert edits
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/70">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Paper Size</th>
                    {SUPPORTED_PRINT_TYPES.map(t => (
                      <th key={t} className="px-8 py-5 text-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                        {t} (per page)
                      </th>
                    ))}
                    <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                      1×10 pages
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="px-8 py-16 text-center">
                        <Loader2 className="w-7 h-7 text-secondary animate-spin mx-auto mb-3" />
                        <p className="font-black text-sm text-gray-500 uppercase tracking-widest">Loading pricing…</p>
                      </td>
                    </tr>
                  ) : SUPPORTED_PAPER_SIZES.map(size => (
                    <tr key={size} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-8 py-8">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white flex items-center justify-center font-black shadow-lg shadow-primary/20">
                            {size}
                          </div>
                          <div>
                            <p className="font-black text-lg text-primary tracking-tight">{size}</p>
                            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                              {size === 'A4' ? '210 × 297 mm' : size === 'A3' ? '297 × 420 mm' : '420 × 594 mm'}
                            </p>
                          </div>
                        </div>
                      </td>
                      {SUPPORTED_PRINT_TYPES.map(type => {
                        const value = pricing[size]?.[type] ?? 0;
                        const origValue = originalPricing[size]?.[type] ?? 0;
                        const isChanged = Number(value) !== Number(origValue);
                        return (
                          <td key={type} className="px-8 py-8">
                            <div className="relative max-w-xs mx-auto">
                              <div className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none">
                                <IndianRupee className={`w-4 h-4 ${isChanged ? 'text-secondary' : 'text-gray-300'} transition-colors`} />
                              </div>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                value={(value === 0 || value === null || value === undefined) ? '' : value}
                                placeholder="0"
                                onChange={(e) => handleChange(size, type, e.target.value)}
                                disabled={saving}
                                className={`w-full pl-12 pr-5 py-4 rounded-2xl font-black text-lg text-primary border-2 shadow-sm focus:outline-none focus:ring-4 transition-all disabled:opacity-70
                                  ${isChanged
                                    ? 'border-secondary bg-secondary/5 focus:border-secondary focus:ring-secondary/20 placeholder:text-amber-600/40'
                                    : 'border-gray-100 bg-gray-50 focus:border-primary/40 focus:ring-primary/10 focus:bg-white placeholder:text-gray-300'
                                  }`}
                              />
                              {isChanged && (
                                <div className="mt-2 text-right">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 text-[10px] font-black uppercase tracking-widest">
                                    <Sparkles className="w-3 h-3" />
                                    was ₹{Number(origValue)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                      <td className="px-8 py-8 text-right">
                        <div className="flex flex-col items-end gap-2">
                          <div className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
                            <IndianRupee className="w-4 h-4 text-secondary" />
                            <span className="font-black text-lg">
                              {calculatePrice(size, 'Black & White', 10, 1, pricing).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-secondary text-primary shadow-lg shadow-secondary/20">
                            <IndianRupee className="w-4 h-4" />
                            <span className="font-black text-lg">
                              {calculatePrice(size, 'Color', 10, 1, pricing).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-8">
          <div className="bg-primary rounded-[2rem] text-white p-8 shadow-2xl shadow-primary/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-navy-gradient opacity-40 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-secondary text-primary shadow-lg shadow-secondary/20">
                  <MonitorPlay className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-xl tracking-tight">Live Preview</h3>
                  <p className="text-xs font-bold text-gray-300/80 mt-0.5">Simulate how customers see pricing</p>
                </div>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Paper size</p>
                    <select
                      value={demoSize}
                      onChange={(e) => setDemoSize(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/10 font-black focus:outline-none focus:border-secondary transition-all"
                    >
                      {SUPPORTED_PAPER_SIZES.map(s => <option key={s} value={s} className="bg-primary text-white">{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Print type</p>
                    <select
                      value={demoType}
                      onChange={(e) => setDemoType(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/10 font-black focus:outline-none focus:border-secondary transition-all"
                    >
                      {SUPPORTED_PRINT_TYPES.map(t => <option key={t} value={t} className="bg-primary text-white">{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Pages</p>
                    <input
                      type="number"
                      min="1"
                      value={demoPages}
                      onChange={(e) => setDemoPages(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/10 font-black focus:outline-none focus:border-secondary transition-all"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Copies</p>
                    <input
                      type="number"
                      min="1"
                      value={demoCopies}
                      onChange={(e) => setDemoCopies(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/10 font-black focus:outline-none focus:border-secondary transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="text-gray-300 uppercase tracking-widest text-[11px]">Per page rate</span>
                    <span className="text-white font-black text-lg inline-flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-secondary" />
                      {Number(demoPerPage).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span className="text-gray-300 uppercase tracking-widest text-[11px]">Pages × Copies</span>
                    <span className="text-white font-black">
                      {Number(demoPages)} × {Number(demoCopies)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-4 mt-3 border-t border-white/10">
                    <span className="text-lg font-black text-gray-300 uppercase tracking-[0.2em]">Total</span>
                    <div className="inline-flex items-center gap-2 text-secondary text-4xl font-black drop-shadow-[0_0_15px_rgba(255,184,0,0.3)]">
                      <IndianRupee className="w-7 h-7" />
                      <span>{demoTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-secondary/10 text-secondary">
                <Copy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-xl text-primary tracking-tight">Sample Order Quotes</h3>
                <p className="text-xs font-bold text-gray-400 mt-0.5">Calculated using the prices above</p>
              </div>
            </div>
            <ul className="space-y-3">
              {sampleRows.map((r, i) => (
                <li key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/70 hover:bg-gray-50 transition-colors border border-gray-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-sm text-primary truncate">{r.title}</p>
                      <p className="text-[11px] font-bold text-gray-400 mt-0.5">
                        {r.size} · {r.type} · {r.pages}pg × {r.copies}cp · @ ₹{Number(r.perPage).toLocaleString('en-IN')}/pg
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-primary font-black text-lg flex-shrink-0 ml-3">
                    <IndianRupee className="w-4 h-4 text-secondary" />
                    <span>{r.total.toLocaleString('en-IN')}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPricing;
