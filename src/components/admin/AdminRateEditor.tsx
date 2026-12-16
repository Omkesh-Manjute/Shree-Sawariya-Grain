import React, { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  Share2,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { CommodityCategory, GrainGrade, RateItem } from '../../types';
import { formatINR } from '../../utils/format';

interface AdminRateEditorProps {
  onOpenPoster: () => void;
}

export const AdminRateEditor: React.FC<AdminRateEditorProps> = ({
  onOpenPoster,
}) => {
  const { rates, publishAllRates, addVariety, lang } = useMandi();
  const [drafts, setDrafts] = useState<RateItem[]>(() => rates);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CommodityCategory>('all');
  const [savedToast, setSavedToast] = useState(false);

  // Add new variety form
  const [showAdd, setShowAdd] = useState(false);
  const [newCategory, setNewCategory] = useState<CommodityCategory>('paddy');
  const [newName, setNewName] = useState('');
  const [newNameHi, setNewNameHi] = useState('');
  const [newGrade, setNewGrade] = useState<GrainGrade>('Mota');
  const [newRate, setNewRate] = useState('2400');
  const [newMsp, setNewMsp] = useState('2300');
  const [newNote, setNewNote] = useState('Saaf sukha maal, instant UPI');
  const [newSampleImage, setNewSampleImage] = useState('/images/paddy-patla.jpg');

  const updateDraft = (id: string, patch: Partial<RateItem>) => {
    setDrafts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const adjustRate = (id: string, delta: number) => {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextToday = Math.max(500, item.todayRate + delta);
        return {
          ...item,
          todayRate: nextToday,
          moisture16Rate: Math.max(500, item.moisture16Rate + delta),
          moisture18Rate: Math.max(500, item.moisture18Rate + delta),
        };
      })
    );
  };

  const handlePublishAll = () => {
    // Snapshot previous published rate into yesterdayRate if the todayRate changed
    const synced = drafts.map((draft) => {
      const original = rates.find((r) => r.id === draft.id);
      if (original && original.todayRate !== draft.todayRate) {
        return { ...draft, yesterdayRate: original.todayRate };
      }
      return draft;
    });
    setDrafts(synced);
    publishAllRates(synced);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleAddVariety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const rateNum = Math.max(500, Number(newRate) || 2300);
    const mspNum = newMsp.trim() ? Number(newMsp) : null;
    const createdItem: Omit<RateItem, 'id'> = {
      category: newCategory,
      name: newName.trim(),
      nameHi: newNameHi.trim() || newName.trim(),
      grade: newGrade,
      todayRate: rateNum,
      yesterdayRate: rateNum,
      mspRate: mspNum,
      moisture16Rate: rateNum - 70,
      moisture18Rate: rateNum - 170,
      isBuyingActive: true,
      note: newNote.trim(),
      imageUrl: newSampleImage,
      sampleCaption: `${newName.trim()} sample`,
    };
    addVariety(createdItem);
    // Sync local draft immediately
    setDrafts((prev) => [
      { ...createdItem, id: `${newCategory}-${Date.now().toString(36)}` },
      ...prev,
    ]);
    setNewName('');
    setNewNameHi('');
    setShowAdd(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const visibleDrafts = drafts.filter((d) =>
    categoryFilter === 'all' ? true : d.category === categoryFilter
  );

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-extrabold text-stone-900">
            {lang === 'hi'
              ? 'Rozana Rate Update Control'
              : 'Daily Rate Editor'}
          </h3>
          <p className="text-xs text-stone-500">
            {lang === 'hi'
              ? 'Yahan rate badalkar "Publish" dabayein — sabhi kisanon ko turant naya rate dikhega.'
              : 'Edit rates below and click Publish — changes go live immediately for farmers.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'hi' ? 'Nayi Variety' : 'Add Variety'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPoster}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            <span>{lang === 'hi' ? 'WhatsApp Card' : 'Rate Poster'}</span>
          </button>

          <button
            type="button"
            onClick={handlePublishAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>
              {lang === 'hi' ? 'Aaj Ke Rates Publish Karein' : 'Publish All Rates'}
            </span>
          </button>
        </div>
      </div>

      {savedToast && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white shadow-sm">
          <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
          <span>
            {lang === 'hi'
              ? 'Naye rates live ho chuke hain! Kisan View mein jaakar dekh sakte hain.'
              : 'Rates published live! Switch to Farmer View to preview.'}
          </span>
        </div>
      )}

      {/* Add New Variety Form */}
      {showAdd && (
        <form
          onSubmit={handleAddVariety}
          className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3"
        >
          <h4 className="text-sm font-extrabold text-emerald-950">
            {lang === 'hi'
              ? 'Nayi Dhan ya Chawal Variety Jodein'
              : 'Add New Paddy / Rice Variety'}
          </h4>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as CommodityCategory)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="paddy">Dhan (Paddy)</option>
              <option value="rice">Chawal (Rice)</option>
            </select>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Variety Name (e.g. Sarna / IR-36)"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            />
            <input
              type="text"
              value={newNameHi}
              onChange={(e) => setNewNameHi(e.target.value)}
              placeholder="Hindi Name (optional)"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            />
            <select
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value as GrainGrade)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="Mota">Mota</option>
              <option value="Patla">Patla</option>
              <option value="Sugandhit">Sugandhit</option>
            </select>
            <input
              type="number"
              required
              value={newRate}
              onChange={(e) => setNewRate(e.target.value)}
              placeholder="Today Rate (Rs/Qtl)"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold"
            />
            <input
              type="number"
              value={newMsp}
              onChange={(e) => setNewMsp(e.target.value)}
              placeholder="MSP (optional)"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            />
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Quality / Payment Note"
              className="sm:col-span-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
            />
            <select
              value={newSampleImage}
              onChange={(e) => setNewSampleImage(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="/images/paddy-mota.jpg">Sample: Mota Dhan</option>
              <option value="/images/paddy-patla.jpg">Sample: Patla Dhan</option>
              <option value="/images/paddy-basmati.jpg">Sample: Chinnor/Basmati Dhan</option>
              <option value="/images/rice-swarna-usna.jpg">Sample: Usna Chawal</option>
              <option value="/images/rice-sona-masoori.jpg">Sample: Steam White Chawal</option>
              <option value="/images/rice-hmt-kolam.jpg">Sample: HMT Kolam Chawal</option>
              <option value="/images/rice-basmati-1121.jpg">Sample: Basmati Sella Chawal</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Add Variety
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex gap-2">
        {(
          [
            { id: 'all', label: lang === 'hi' ? 'Sabhi' : 'All' },
            { id: 'paddy', label: lang === 'hi' ? 'Dhan (Paddy)' : 'Paddy' },
            { id: 'rice', label: lang === 'hi' ? 'Chawal (Rice)' : 'Rice' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
              categoryFilter === tab.id
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rate Editing Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {visibleDrafts.map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl border p-4 shadow-xs space-y-3 ${
              item.isBuyingActive
                ? 'border-stone-200 bg-white'
                : 'border-stone-200 bg-stone-50 opacity-80'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-12 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                )}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700">
                      {item.category === 'paddy' ? 'DHAN' : 'CHAWAL'} • {item.grade}
                    </span>
                  </div>
                  <h4 className="mt-1 text-sm font-extrabold text-stone-900">
                    {item.name}
                  </h4>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateDraft(item.id, { isBuyingActive: !item.isBuyingActive })
                }
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                  item.isBuyingActive
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-stone-200 text-stone-700'
                }`}
              >
                {item.isBuyingActive ? (
                  <>
                    <ToggleRight className="h-4 w-4 text-emerald-700" />
                    <span>{lang === 'hi' ? 'Kharidi Chalu' : 'Active'}</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="h-4 w-4 text-stone-500" />
                    <span>{lang === 'hi' ? 'Band' : 'Paused'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Today Rate Stepper */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 p-2.5 border border-stone-200">
              <div>
                <p className="text-[11px] font-semibold text-stone-600">
                  {lang === 'hi' ? '14% Sukha Rate (Rs/Qtl)' : 'Base Rate (14%)'}
                </p>
                <p className="text-[10px] text-stone-400">
                  Kal ka rate: {formatINR(item.yesterdayRate)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => adjustRate(item.id, -10)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 cursor-pointer"
                  title="-10"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  value={item.todayRate}
                  onChange={(e) =>
                    updateDraft(item.id, {
                      todayRate: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-20 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-center text-sm font-extrabold text-emerald-800 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => adjustRate(item.id, 10)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 cursor-pointer"
                  title="+10"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Moisture Slabs Editable */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                  15-16% Nami Rate
                </label>
                <input
                  type="number"
                  value={item.moisture16Rate}
                  onChange={(e) =>
                    updateDraft(item.id, {
                      moisture16Rate: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-bold text-stone-900"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                  17-18% Geela Rate
                </label>
                <input
                  type="number"
                  value={item.moisture18Rate}
                  onChange={(e) =>
                    updateDraft(item.id, {
                      moisture18Rate: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-bold text-stone-900"
                />
              </div>
            </div>

            <input
              type="text"
              value={item.note}
              onChange={(e) => updateDraft(item.id, { note: e.target.value })}
              placeholder="Note for farmers..."
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] text-stone-700 focus:bg-white focus:outline-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
