import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Scale,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { formatINR } from '../../utils/format';

interface SarkariCompareCardProps {
  onSellNow: (varietyId: string) => void;
}

export const SarkariCompareCard: React.FC<SarkariCompareCardProps> = ({
  onSellNow,
}) => {
  const { rates, profile, lang } = useMandi();
  const paddyRates = rates.filter((r) => r.category === 'paddy' && r.isBuyingActive);

  const [selectedId, setSelectedId] = useState<string>(
    paddyRates.find((r) => r.id === 'hmt')?.id ?? paddyRates[0]?.id ?? ''
  );
  const [quintals, setQuintals] = useState<string>('20');

  const item = paddyRates.find((r) => r.id === selectedId) ?? paddyRates[0];
  if (!item) return null;

  const qtl = Math.max(1, Number(quintals) || 1);
  const directRate = item.todayRate + profile.appBookingBonus;
  const directTotal = qtl * directRate;

  const referenceMsp = item.mspRate ?? 2320;
  const mspTotal = qtl * referenceMsp;
  const rateDiffPerQtl = directRate - referenceMsp;
  const totalDiff = directTotal - mspTotal;
  const isHighPremium = rateDiffPerQtl >= 250 || item.mspRate === null;

  return (
    <section className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-xs space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/70 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-950">
            <Scale className="h-3 w-3" />
            <span>
              {lang === 'hi'
                ? 'Sahi Faisla • Sahi Salah'
                : 'Honest Comparison Tool'}
            </span>
          </div>
          <h3 className="mt-1 text-sm sm:text-base font-extrabold text-stone-900">
            {lang === 'hi'
              ? 'Sarkari MSP / Bonus vs Aaj Ka Seedha Rate'
              : 'Govt MSP / Bonus vs Direct Buyer Rate'}
          </h3>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="block text-[11px] font-bold text-stone-700 mb-1">
            {lang === 'hi' ? 'Dhan Ki Kism Chunein' : 'Select Paddy Variety'}
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full max-w-full min-w-0 truncate rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900 focus:border-emerald-600 focus:outline-none"
          >
            {paddyRates.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({formatINR(r.todayRate)}/Qtl)
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label className="block text-[11px] font-bold text-stone-700 mb-1">
            {lang === 'hi' ? 'Kitna Quintal Dhan Hai?' : 'Quantity (Quintals)'}
          </label>
          <input
            type="number"
            min={1}
            value={quintals}
            onChange={(e) => setQuintals(e.target.value)}
            className="w-full max-w-full min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Govt Center Card */}
        <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-stone-800">
              {lang === 'hi' ? 'Sarkari Kendra (MSP)' : 'Govt Center (MSP)'}
            </span>
            <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
              {item.mspRate ? 'MSP Lagu' : 'Grade-A Ref'}
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold text-stone-800">
              {formatINR(referenceMsp)}
              <span className="text-xs font-medium text-stone-500"> /Qtl</span>
            </p>
            <p className="text-xs font-bold text-stone-600">
              Total ({qtl} Qtl): {formatINR(mspTotal)}
            </p>
          </div>
          <ul className="space-y-1 text-[11px] text-stone-600 pt-1 border-t border-stone-100">
            <li className="flex items-start gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? '7/12 & e-Pik Pahani limit tak hi kharid'
                  : 'Capped by 7/12 land & e-Pik Pahani limit'}
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'Payment & rajya bonus mein 2–6 mahine tak wait'
                  : 'Payment & state bonus may take 2–6 months'}
              </span>
            </li>
          </ul>
        </div>

        {/* Direct Buyer Card */}
        <div className="rounded-xl border-2 border-emerald-700 bg-emerald-950 text-white p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{profile.firmName}</span>
            </span>
            <span className="rounded bg-emerald-800 px-2 py-0.5 text-[10px] font-bold text-emerald-100">
              Same-Day UPI
            </span>
          </div>
          <div>
            <p className="text-lg font-extrabold text-white">
              {formatINR(directRate)}
              <span className="text-xs font-medium text-emerald-200">
                {' '}
                /Qtl (+Bonus)
              </span>
            </p>
            <p className="text-xs font-bold text-amber-300">
              Total ({qtl} Qtl): {formatINR(directTotal)}
            </p>
          </div>
          <ul className="space-y-1 text-[11px] text-emerald-100 pt-1 border-t border-emerald-800">
            <li className="flex items-start gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'Koi limit nahi — saara dhan turant bikega'
                  : 'No hectare cap — sell unlimited surplus'}
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-300 shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'Tulaai ke din hi UPI / Bank transfer + Gaon pickup'
                  : 'Same-day UPI payout + free pickup option'}
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Smart Honest Recommendation */}
      <div className="rounded-xl bg-white p-3 border border-amber-200 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-extrabold text-stone-900">
              {isHighPremium
                ? lang === 'hi'
                  ? `Seedhe App Par ${formatINR(totalDiff)} (${formatINR(rateDiffPerQtl)}/Qtl) Zyada Fayda!`
                  : `Earn ${formatINR(totalDiff)} (${formatINR(rateDiffPerQtl)}/Qtl) More Directly!`
                : lang === 'hi'
                  ? 'Smart Salah: Limit Ka Dhan Sarkari, Baaki Turant Yahan!'
                  : 'Smart Advice: Surplus & Urgent Cash Sell Directly!'}
            </p>
            <p className="text-[11px] text-stone-600 mt-0.5">
              {isHighPremium
                ? lang === 'hi'
                  ? `${item.name} par open market rate MSP se kaafi upar hai. Isse direct bechne mein hi sabse zyada fayda aur turant paisa hai.`
                  : `Fine variety ${item.name} pays well above MSP here with instant payout.`
                : lang === 'hi'
                  ? 'Agar aapki 7/12 limit bachi hai aur bonus ke liye 2–6 mahine ruk sakte hain toh sarkari registration karein; extra dhan, 16-18% nami, ya turant paise ke liye yahan bechein.'
                  : 'Use Govt center only up to your 7/12 limit if you can wait months for bonus; sell surplus, moist grain, or urgent stock here.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSellNow(item.id)}
          className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
        >
          {lang === 'hi' ? 'Seedha Bechein' : 'Sell Directly'}
        </button>
      </div>
    </section>
  );
};
