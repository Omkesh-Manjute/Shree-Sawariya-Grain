import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  MapPin,
  Megaphone,
  Minus,
  Phone,
  Search,
  Share2,
  ShieldCheck,
  Truck,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from 'lucide-react';
import { SarkariCompareCard } from './SarkariCompareCard';
import { useMandi } from '../../context/MandiContext';
import { CommodityCategory, GrainGrade, MoistureLevel, RateItem } from '../../types';
import {
  formatDateTime,
  formatINR,
  speakDailyRates,
  stopSpeech,
} from '../../utils/format';

interface KisanRatesViewProps {
  onSelectForSell: (varietyId: string, moisture?: MoistureLevel) => void;
  onOpenPoster: () => void;
}

export const KisanRatesView: React.FC<KisanRatesViewProps> = ({
  onSelectForSell,
  onOpenPoster,
}) => {
  const { profile, rates, lang, getRateForMoisture } = useMandi();
  const [category, setCategory] = useState<CommodityCategory>('paddy');
  const [gradeFilter, setGradeFilter] = useState<'ALL' | GrainGrade>('ALL');
  const [search, setSearch] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [inspectItem, setInspectItem] = useState<RateItem | null>(null);

  // Quick inline calculator state
  const [showCalc, setShowCalc] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [calcVarietyId, setCalcVarietyId] = useState<string>(
    rates.find((r) => r.isBuyingActive)?.id ?? rates[0]?.id ?? ''
  );
  const [calcQuintals, setCalcQuintals] = useState<string>('20');
  const [calcMoisture, setCalcMoisture] = useState<MoistureLevel>('14');

  const filteredRates = useMemo(() => {
    return rates.filter((r) => {
      if (r.category !== category) return false;
      if (gradeFilter !== 'ALL' && r.grade !== gradeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.name.toLowerCase().includes(q) ||
          r.nameHi.toLowerCase().includes(q) ||
          r.grade.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rates, category, gradeFilter, search]);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
    } else {
      const ok = speakDailyRates(rates, profile.firmName, lang, () =>
        setIsSpeaking(false)
      );
      if (ok) setIsSpeaking(true);
    }
  };

  const calcItem: RateItem | undefined =
    rates.find((r) => r.id === calcVarietyId) ?? rates[0];
  const calcQtlNum = Math.max(0, Number(calcQuintals) || 0);
  const calcBaseRate = calcItem ? getRateForMoisture(calcItem, calcMoisture) : 0;
  const calcFinalRate = calcBaseRate + profile.appBookingBonus;
  const calcTotal = calcQtlNum * calcFinalRate;

  const activeTickerRates = useMemo(
    () => rates.filter((r) => r.isBuyingActive),
    [rates]
  );

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Trust & Licence Hero Card + Live Side-Sliding Rate Ticker */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-4 text-white shadow-lg border border-emerald-700/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/70 px-2.5 py-1 text-[11px] font-semibold text-amber-300 border border-emerald-600/50">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {lang === 'hi'
                    ? `Seedha Bikri • ${profile.licenceNo}`
                    : `Direct Licensed Buyer • ${profile.licenceNo}`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                <span>{lang === 'hi' ? 'LIVE BHAV' : 'LIVE RATES'}</span>
              </span>
            </div>

            <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
              {lang === 'hi'
                ? 'Aaj Ke Taaza Dhan-Chawal Bhav'
                : "Today's Live Paddy & Rice Rates"}
            </h2>
            <p className="flex items-start gap-1.5 text-xs text-emerald-100/90">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300 mt-0.5" />
              <span>{profile.location}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${profile.phone.replace(/\s+/g, '')}`}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-emerald-950 shadow-sm hover:bg-emerald-50 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'Seedha Call' : 'Call Buyer'}</span>
            </a>
            <button
              type="button"
              onClick={onOpenPoster}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-stone-950 shadow-sm hover:bg-amber-300 transition-colors cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'Rate Card Share' : 'Share Rates'}</span>
            </button>
          </div>
        </div>

        {/* Side-Sliding Live Rate Ticker with Grain Photos */}
        {activeTickerRates.length > 0 && (
          <div className="mt-3.5 rounded-xl bg-emerald-950/65 border border-emerald-700/50 py-2.5 overflow-hidden">
            <div className="flex items-center justify-between px-3 pb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {lang === 'hi'
                  ? 'Chalte Live Rates • Sample Par Tap Karein'
                  : 'Live Sliding Rates • Tap Any Sample'}
              </span>
              <span className="text-[10px] font-medium text-emerald-200/80">
                {activeTickerRates.length} {lang === 'hi' ? 'Kismein' : 'Varieties'}
              </span>
            </div>

            <div className="marquee-wrapper overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
              <div className="animate-mandi-marquee flex gap-2.5 px-2">
                {[...activeTickerRates, ...activeTickerRates].map((item, idx) => {
                  const delta = item.todayRate - item.yesterdayRate;
                  return (
                    <button
                      key={`${item.id}-${idx}`}
                      type="button"
                      onClick={() => setInspectItem(item)}
                      className="flex shrink-0 items-center gap-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 px-2.5 py-2 text-left transition-colors cursor-pointer"
                    >
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-11 w-11 shrink-0 rounded-lg object-cover border border-amber-300/40"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-emerald-900/90 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-200 border border-emerald-700/60">
                            {item.category === 'paddy' ? 'DHAN' : 'CHAWAL'}
                          </span>
                          {delta !== 0 && (
                            <span
                              className={`inline-flex items-center text-[10px] font-bold ${
                                delta > 0 ? 'text-emerald-300' : 'text-red-300'
                              }`}
                            >
                              {delta > 0 ? (
                                <ArrowUpRight className="h-3 w-3" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3" />
                              )}
                              {delta > 0 ? `+${delta}` : delta}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 max-w-[138px] truncate text-xs font-bold text-white">
                          {item.name}
                        </p>
                        <p className="text-xs font-extrabold text-amber-300">
                          {formatINR(item.todayRate)}
                          <span className="text-[10px] font-normal text-emerald-200">
                            /Qtl
                          </span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Announcement strip */}
        {profile.announcement && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-emerald-950/50 px-3 py-2 text-xs text-emerald-100 border border-emerald-700/40">
            <Megaphone className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
            <p className="leading-relaxed">{profile.announcement}</p>
          </div>
        )}

        {/* Quick Benefits Strip */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
          <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 border border-white/10">
            <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span>
              {lang === 'hi'
                ? `App Bonus: +${formatINR(profile.appBookingBonus)}/Qtl`
                : `App Bonus: +${formatINR(profile.appBookingBonus)}/Qtl`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 border border-white/10">
            <Truck className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span>
              {lang === 'hi'
                ? `${profile.pickupMinQuintal}+ Qtl Free Pickup`
                : `Free Pickup (${profile.pickupMinQuintal}+ Qtl)`}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-start gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 border border-white/10 text-emerald-100">
            <span>
              {lang === 'hi' ? 'Update:' : 'Updated:'}{' '}
              {formatDateTime(profile.ratesUpdatedAt, lang)}
            </span>
          </div>
        </div>
      </section>

      {/* Utility Action Bar: Voice Reader + Rate Calculator + Sarkari Compare */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={handleToggleSpeech}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold shadow-xs transition-colors cursor-pointer ${
            isSpeaking
              ? 'border-amber-500 bg-amber-50 text-amber-900'
              : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-100'
          }`}
        >
          {isSpeaking ? (
            <>
              <VolumeX className="h-4 w-4 text-amber-700" />
              <span>{lang === 'hi' ? 'Awaaz Band' : 'Stop Audio'}</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-emerald-700" />
              <span>{lang === 'hi' ? 'Rate Sunein' : 'Listen Rates'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowCalc((v) => !v);
            setShowCompare(false);
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold shadow-xs transition-colors cursor-pointer ${
            showCalc
              ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
              : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-100'
          }`}
        >
          <Calculator className="h-4 w-4 text-emerald-700" />
          <span>{lang === 'hi' ? 'Daam Calculator' : 'Price Calculator'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowCompare((v) => !v);
            setShowCalc(false);
          }}
          className={`col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold shadow-xs transition-colors cursor-pointer ${
            showCompare
              ? 'border-amber-600 bg-amber-50 text-amber-950'
              : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-100'
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-amber-600" />
          <span>
            {lang === 'hi' ? 'Sarkari vs Direct Compare' : 'MSP vs Direct'}
          </span>
        </button>
      </div>

      {showCompare && (
        <SarkariCompareCard
          onSellNow={(varietyId) => onSelectForSell(varietyId, '14')}
        />
      )}

      {/* Collapsible Price & Moisture Calculator */}
      {showCalc && calcItem && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-emerald-950">
              {lang === 'hi'
                ? 'Aaj Kitna Paisa Banega? (Hisaab Lagayein)'
                : 'Calculate Your Expected Payout'}
            </h3>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
              +{formatINR(profile.appBookingBonus)}/Qtl Bonus Included
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                {lang === 'hi' ? 'Kism Chunein' : 'Select Variety'}
              </label>
              <select
                value={calcVarietyId}
                onChange={(e) => setCalcVarietyId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-600 focus:outline-none"
              >
                {rates
                  .filter((r) => r.isBuyingActive)
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.category === 'paddy' ? 'Dhan' : 'Chawal'})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                {lang === 'hi' ? 'Wajan (Quintal)' : 'Quantity (Quintals)'}
              </label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={calcQuintals}
                onChange={(e) => setCalcQuintals(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                {lang === 'hi' ? 'Nami (Moisture %)' : 'Moisture Level'}
              </label>
              <select
                value={calcMoisture}
                onChange={(e) => setCalcMoisture(e.target.value as MoistureLevel)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="14">14% tak (Sukha) — {formatINR(calcItem.todayRate)}</option>
                <option value="16">15–16% (Halka Nami) — {formatINR(calcItem.moisture16Rate)}</option>
                <option value="18">17–18% (Geela) — {formatINR(calcItem.moisture18Rate)}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-xl bg-white p-3 border border-emerald-200 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] text-stone-500">
                {lang === 'hi'
                  ? `Final Rate: ${formatINR(calcBaseRate)} + ${formatINR(profile.appBookingBonus)} Bonus = ${formatINR(calcFinalRate)}/Qtl`
                  : `Effective Rate: ${formatINR(calcFinalRate)}/Qtl (incl. bonus)`}
              </p>
              <p className="text-xl font-extrabold text-emerald-800">
                {formatINR(calcTotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectForSell(calcItem.id, calcMoisture)}
              className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
            >
              {lang === 'hi' ? 'Is Rate Par Bechein' : 'Sell at This Rate'}
            </button>
          </div>
        </section>
      )}

      {/* Category Switcher + Search + Grade Filter */}
      <div className="space-y-2.5">
        <div className="flex rounded-xl bg-stone-200/80 p-1">
          <button
            type="button"
            onClick={() => setCategory('paddy')}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              category === 'paddy'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {lang === 'hi'
              ? `Dhan (Paddy) — ${rates.filter((r) => r.category === 'paddy').length}`
              : `Paddy (Dhan) — ${rates.filter((r) => r.category === 'paddy').length}`}
          </button>
          <button
            type="button"
            onClick={() => setCategory('rice')}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
              category === 'rice'
                ? 'bg-white text-emerald-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {lang === 'hi'
              ? `Chawal (Rice) — ${rates.filter((r) => r.category === 'rice').length}`
              : `Rice (Chawal) — ${rates.filter((r) => r.category === 'rice').length}`}
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'Dhan ya chawal ka naam khojein (Swarna, HMT, Basmati)...'
                  : 'Search variety (Swarna, HMT, Basmati)...'
              }
              className="w-full rounded-xl border border-stone-200 bg-white pl-9 pr-3 py-2 text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(['ALL', 'Mota', 'Patla', 'Sugandhit'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  gradeFilter === g
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                {g === 'ALL' ? (lang === 'hi' ? 'Sabhi' : 'All') : g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Rate Cards Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filteredRates.map((item) => {
          const diff = item.todayRate - item.yesterdayRate;
          const mspDiff =
            item.mspRate !== null ? item.todayRate - item.mspRate : null;

          return (
            <article
              key={item.id}
              className={`rounded-2xl border bg-white p-4 shadow-xs transition-all ${
                item.isBuyingActive
                  ? 'border-stone-200 hover:border-emerald-300'
                  : 'border-stone-200 bg-stone-50/70 opacity-75'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Sample Image Thumbnail */}
                {item.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setInspectItem(item)}
                    className="group relative h-20 w-20 sm:h-22 sm:w-22 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 cursor-pointer"
                    title={lang === 'hi' ? 'Sample Photo Bada Dekhein' : 'Zoom Sample Photo'}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-md bg-stone-950/70 text-white">
                      <ZoomIn className="h-3 w-3" />
                    </span>
                  </button>
                )}

                <div className="min-w-0 flex-1 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-700">
                        {item.grade}
                      </span>
                      {mspDiff !== null && mspDiff >= 0 && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                          {lang === 'hi'
                            ? `MSP +${formatINR(mspDiff)}`
                            : `+${formatINR(mspDiff)} vs MSP`}
                        </span>
                      )}
                      {!item.isBuyingActive && (
                        <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700 border border-red-200">
                          {lang === 'hi' ? 'Kharidi Ruki Hai' : 'Buying Paused'}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm sm:text-base font-extrabold text-stone-900 leading-snug">
                      {item.name}
                    </h3>
                    <p className="text-xs text-stone-500 truncate">{item.nameHi}</p>
                  </div>

                  {/* Big Rate Block */}
                  <div className="text-right shrink-0">
                    <p className="text-xl sm:text-2xl font-extrabold tracking-tight text-emerald-800">
                      {formatINR(item.todayRate)}
                    </p>
                    <p className="text-[11px] font-medium text-stone-500">
                      {lang === 'hi' ? 'prati quintal' : 'per quintal'}
                    </p>
                    <div className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-bold">
                      {diff > 0 ? (
                        <span className="inline-flex items-center text-emerald-700">
                          <ArrowUpRight className="h-3.5 w-3.5" />
                          +{formatINR(diff)}
                        </span>
                      ) : diff < 0 ? (
                        <span className="inline-flex items-center text-red-600">
                          <ArrowDownRight className="h-3.5 w-3.5" />
                          {formatINR(diff)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-stone-500">
                          <Minus className="h-3 w-3 mr-0.5" />
                          {lang === 'hi' ? 'Sthir' : 'No change'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Moisture Slabs */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-stone-50 p-2 border border-stone-200/70 text-center">
                <div>
                  <p className="text-[10px] font-medium text-stone-500">
                    {lang === 'hi' ? '14% Sukha' : '<=14% Dry'}
                  </p>
                  <p className="text-xs font-bold text-stone-900">
                    {formatINR(item.todayRate)}
                  </p>
                </div>
                <div className="border-x border-stone-200">
                  <p className="text-[10px] font-medium text-stone-500">
                    {lang === 'hi' ? '15-16% Nami' : '15-16% Moist'}
                  </p>
                  <p className="text-xs font-bold text-stone-800">
                    {formatINR(item.moisture16Rate)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-stone-500">
                    {lang === 'hi' ? '17-18% Geela' : '17-18% Wet'}
                  </p>
                  <p className="text-xs font-bold text-stone-700">
                    {formatINR(item.moisture18Rate)}
                  </p>
                </div>
              </div>

              {/* Footer note + CTA */}
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-[11px] text-stone-600 line-clamp-1">
                  {item.note}
                </p>
                <button
                  type="button"
                  disabled={!item.isBuyingActive}
                  onClick={() => onSelectForSell(item.id, '14')}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                    item.isBuyingActive
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer'
                      : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  {lang === 'hi' ? 'Bechne Ke Liye Chunein' : 'Sell Now'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredRates.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-stone-700">
            {lang === 'hi'
              ? 'Is naam ki koi variety nahi mili.'
              : 'No matching varieties found.'}
          </p>
        </div>
      )}

      {/* Sample Grain Zoom Inspection Modal */}
      {inspectItem && inspectItem.imageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/75 p-0 sm:p-4 backdrop-blur-xs"
          onClick={() => setInspectItem(null)}
        >
          <div
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
              <div>
                <h3 className="text-sm font-extrabold text-stone-900">
                  {inspectItem.name}
                </h3>
                <p className="text-[11px] text-stone-500">
                  {inspectItem.sampleCaption || inspectItem.nameHi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-stone-900">
              <img
                src={inspectItem.imageUrl}
                alt={inspectItem.name}
                className="w-full max-h-80 object-cover"
              />
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-stone-500">
                    {lang === 'hi' ? 'Aaj Ka Pakka Rate' : "Today's Rate"}
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-800">
                    {formatINR(inspectItem.todayRate)}{' '}
                    <span className="text-xs font-semibold text-stone-500">
                      / Quintal
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!inspectItem.isBuyingActive}
                  onClick={() => {
                    const id = inspectItem.id;
                    setInspectItem(null);
                    onSelectForSell(id, '14');
                  }}
                  className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer disabled:bg-stone-300"
                >
                  {lang === 'hi' ? 'Is Rate Par Bechein' : 'Sell This Variety'}
                </button>
              </div>
              <p className="text-xs text-stone-600">{inspectItem.note}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
