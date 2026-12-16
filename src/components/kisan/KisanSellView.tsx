import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { DeliveryMode, MoistureLevel, SellRequest } from '../../types';
import { formatINR } from '../../utils/format';

interface KisanSellViewProps {
  initialVarietyId?: string;
  initialMoisture?: MoistureLevel;
  onGoToOrders: () => void;
}

export const KisanSellView: React.FC<KisanSellViewProps> = ({
  initialVarietyId,
  initialMoisture = '14',
  onGoToOrders,
}) => {
  const { rates, villages, profile, submitSellRequest, getRateForMoisture, lang } =
    useMandi();

  const activeRates = rates.filter((r) => r.isBuyingActive);
  const defaultId = initialVarietyId || activeRates[0]?.id || rates[0]?.id || '';

  const [farmerName, setFarmerName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState(villages[0]?.name ?? '');
  const [customVillage, setCustomVillage] = useState('');
  const [varietyId, setVarietyId] = useState(defaultId);
  const [bags, setBags] = useState<string>('50');
  const [quintals, setQuintals] = useState<string>('20');
  const [moisture, setMoisture] = useState<MoistureLevel>(initialMoisture);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('pickup');
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SellRequest | null>(null);

  useEffect(() => {
    if (initialVarietyId) setVarietyId(initialVarietyId);
  }, [initialVarietyId]);

  useEffect(() => {
    if (initialMoisture) setMoisture(initialMoisture);
  }, [initialMoisture]);

  const selectedItem =
    rates.find((r) => r.id === varietyId) ?? activeRates[0] ?? rates[0];
  const baseRate = selectedItem ? getRateForMoisture(selectedItem, moisture) : 0;
  const quotedRate = baseRate + profile.appBookingBonus;
  const qtlNum = Math.max(0, Number(quintals) || 0);
  const bagsNum = Math.max(0, Number(bags) || 0);
  const estimatedAmount = qtlNum * quotedRate;

  const handleBagsChange = (val: string) => {
    setBags(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      // Standard 40 kg paddy bag = 0.4 quintal
      setQuintals((num * 0.4).toFixed(1).replace(/\.0$/, ''));
    }
  };

  const handleQuintalsChange = (val: string) => {
    setQuintals(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0) {
      setBags(String(Math.round(num / 0.4)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalVillage =
      village === '__other__' ? customVillage.trim() : village.trim();

    if (!farmerName.trim()) {
      setError(
        lang === 'hi' ? 'Kripya apna naam darj karein.' : 'Please enter your name.'
      );
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError(
        lang === 'hi'
          ? 'Sahi 10-digit mobile number daalein.'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    if (!finalVillage) {
      setError(
        lang === 'hi' ? 'Apne gaon ka naam chunein.' : 'Please enter your village.'
      );
      return;
    }
    if (qtlNum <= 0) {
      setError(
        lang === 'hi'
          ? 'Quintal ya bori ki sankhya daalein.'
          : 'Enter valid quantity.'
      );
      return;
    }
    if (!selectedItem) return;

    const created = submitSellRequest({
      farmerName: farmerName.trim(),
      phone: phone.trim(),
      village: finalVillage,
      varietyId: selectedItem.id,
      varietyName: selectedItem.name,
      category: selectedItem.category,
      estimatedBags: bagsNum,
      estimatedQuintals: qtlNum,
      moistureLevel: moisture,
      deliveryMode,
      quotedRate,
      estimatedAmount,
    });

    setSubmittedTicket(created);
  };

  if (submittedTicket) {
    const waConfirmText = encodeURIComponent(
      `Namaste ${profile.firmName}, maine app se dhan bechne ki request bheji hai.\nRequest ID: ${submittedTicket.id}\nNaam: ${submittedTicket.farmerName}\nGaon: ${submittedTicket.village}\nKism: ${submittedTicket.varietyName}\nWajan: ${submittedTicket.estimatedQuintals} Qtl (${submittedTicket.estimatedBags} Bori)\nMode: ${submittedTicket.deliveryMode === 'pickup' ? 'Gaon Pickup' : 'Godown Delivery'}`
    );

    return (
      <div className="mx-auto max-w-xl space-y-4 pb-20 md:pb-8">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
              {submittedTicket.id}
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-stone-900">
              {lang === 'hi'
                ? 'Aapki Bikri Request Pahunch Gayi!'
                : 'Sell Request Submitted!'}
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              {lang === 'hi'
                ? `${profile.firmName} ki team jald hi aapse sampark karke pickup ya tulaai ka token degi.`
                : `${profile.firmName} will review and assign your pickup or unloading token shortly.`}
            </p>
          </div>

          <div className="rounded-xl bg-stone-50 p-4 text-left text-xs space-y-2 border border-stone-200">
            <div className="flex justify-between">
              <span className="text-stone-500">Kisan / Gaon:</span>
              <span className="font-bold text-stone-900">
                {submittedTicket.farmerName} ({submittedTicket.village})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Kism:</span>
              <span className="font-bold text-stone-900">
                {submittedTicket.varietyName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Matra:</span>
              <span className="font-bold text-stone-900">
                {submittedTicket.estimatedQuintals} Qtl ({submittedTicket.estimatedBags} Bori)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Pakka Rate (Bonus sahit):</span>
              <span className="font-bold text-emerald-800">
                {formatINR(submittedTicket.quotedRate)} / Qtl
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2">
              <span className="font-semibold text-stone-700">Anumanit Rashi:</span>
              <span className="text-base font-extrabold text-emerald-800">
                {formatINR(submittedTicket.estimatedAmount)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <a
              href={`https://wa.me/${profile.whatsapp}?text=${waConfirmText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <ExternalLink className="h-4 w-4" />
              <span>
                {lang === 'hi' ? 'WhatsApp Par Bhejein' : 'Send on WhatsApp'}
              </span>
            </a>
            <button
              type="button"
              onClick={onGoToOrders}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-3 text-xs font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>
                {lang === 'hi' ? 'Status & Parchi Dekhein' : 'View My Orders'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSubmittedTicket(null);
              setFarmerName('');
              setPhone('');
            }}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            {lang === 'hi' ? '+ Ek Aur Request Daalein' : '+ Submit Another Request'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-20 md:pb-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <div className="border-b border-stone-100 pb-3 mb-4">
          <h2 className="text-lg font-extrabold text-stone-900">
            {lang === 'hi'
              ? `Seedha ${profile.firmName} Ko Bechein`
              : `Sell Directly to ${profile.firmName}`}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {lang === 'hi'
              ? `App se booking karne par +${formatINR(profile.appBookingBonus)}/Qtl bonus aur priority tulaai milegi.`
              : `Get +${formatINR(profile.appBookingBonus)}/Qtl app booking bonus and priority weighing token.`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Farmer Identity */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {lang === 'hi' ? 'Kisan Ka Naam *' : 'Farmer Name *'}
              </label>
              <input
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                placeholder={lang === 'hi' ? 'Jaise: Rameshwar Sahu' : 'Full name'}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {lang === 'hi' ? 'Mobile Number *' : 'Mobile Number *'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit number"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Village */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {lang === 'hi' ? 'Apna Gaon Chunein *' : 'Select Village *'}
              </label>
              <select
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-emerald-600 focus:outline-none"
              >
                {villages.map((v) => (
                  <option key={v.id} value={v.name}>
                    {v.name} ({v.distanceKm} km)
                  </option>
                ))}
                <option value="__other__">
                  {lang === 'hi' ? 'Naya / Dusra Gaon' : 'Other Village'}
                </option>
              </select>
            </div>

            {village === '__other__' && (
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  {lang === 'hi' ? 'Gaon Ka Naam Likhein *' : 'Enter Village Name *'}
                </label>
                <input
                  type="text"
                  value={customVillage}
                  onChange={(e) => setCustomVillage(e.target.value)}
                  placeholder={lang === 'hi' ? 'Gaon / Panchayat' : 'Village name'}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            )}

            <div className={village === '__other__' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {lang === 'hi' ? 'Dhan / Chawal Ki Kism *' : 'Variety *'}
              </label>
              <select
                value={varietyId}
                onChange={(e) => setVarietyId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-900 focus:border-emerald-600 focus:outline-none"
              >
                {activeRates.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {formatINR(r.todayRate)}/Qtl
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedItem?.imageUrl && (
            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-2.5">
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                className="h-14 w-14 rounded-lg object-cover border border-stone-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-900 truncate">
                  {selectedItem.name}
                </p>
                <p className="text-[11px] text-stone-600 line-clamp-2">
                  {selectedItem.sampleCaption || selectedItem.note}
                </p>
              </div>
            </div>
          )}

          {/* Quantity: Bags <-> Quintals */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {lang === 'hi' ? 'Kitni Bori (40 Kg)' : 'Bags (40 kg each)'}
              </label>
              <input
                type="number"
                min={1}
                value={bags}
                onChange={(e) => handleBagsChange(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {lang === 'hi' ? 'Kul Wajan (Quintal) *' : 'Total Quintals *'}
              </label>
              <input
                type="number"
                min={0.5}
                step="0.5"
                value={quintals}
                onChange={(e) => handleQuintalsChange(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Moisture Selection */}
          {selectedItem && (
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                {lang === 'hi'
                  ? 'Dhan Ki Quality / Nami (Moisture) Chunein'
                  : 'Select Grain Moisture Condition'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {
                      val: '14' as MoistureLevel,
                      title: lang === 'hi' ? 'Sukha (<=14%)' : 'Dry <=14%',
                      rate: selectedItem.todayRate,
                    },
                    {
                      val: '16' as MoistureLevel,
                      title: lang === 'hi' ? 'Halka Nami (16%)' : '15-16% Moist',
                      rate: selectedItem.moisture16Rate,
                    },
                    {
                      val: '18' as MoistureLevel,
                      title: lang === 'hi' ? 'Geela (17-18%)' : '17-18% Wet',
                      rate: selectedItem.moisture18Rate,
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setMoisture(opt.val)}
                    className={`rounded-xl border p-2.5 text-center transition-all cursor-pointer ${
                      moisture === opt.val
                        ? 'border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <p className="text-[11px] font-semibold text-stone-600">
                      {opt.title}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-emerald-800">
                      {formatINR(opt.rate)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Mode */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              {lang === 'hi' ? 'Maal Kaise Pahunchayenge?' : 'Delivery Option'}
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryMode('pickup')}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  deliveryMode === 'pickup'
                    ? 'border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <Truck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-stone-900">
                    {lang === 'hi' ? 'Gaon Se Pickup Chahiye' : 'Village Pickup'}
                  </p>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    {qtlNum >= profile.pickupMinQuintal
                      ? lang === 'hi'
                        ? 'Free pickup uplabdh hai'
                        : 'Eligible for free pickup'
                      : lang === 'hi'
                        ? `${profile.pickupMinQuintal} Qtl se kam par gaon clubbing hogi`
                        : `Under ${profile.pickupMinQuintal} Qtl: clubbed with village route`}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMode('godown')}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  deliveryMode === 'godown'
                    ? 'border-emerald-700 bg-emerald-50 ring-1 ring-emerald-700'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <Warehouse className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-stone-900">
                    {lang === 'hi'
                      ? 'Khud Godown / Kante Par Laayenge'
                      : 'Self Drop at Godown'}
                  </p>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    {lang === 'hi'
                      ? 'Bina line mein lage Priority Token milega'
                      : 'Get Priority Unloading Token (No Queue)'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Live Payout Summary */}
          <div className="rounded-xl bg-emerald-900 p-4 text-white flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-medium text-emerald-200">
                {lang === 'hi'
                  ? `Pakka Rate: ${formatINR(baseRate)} + ${formatINR(profile.appBookingBonus)} Bonus = ${formatINR(quotedRate)}/Qtl`
                  : `Effective Rate: ${formatINR(quotedRate)}/Qtl`}
              </p>
              <p className="text-2xl font-extrabold text-amber-300">
                {formatINR(estimatedAmount)}
              </p>
              <p className="text-[11px] text-emerald-100">
                {lang === 'hi'
                  ? 'Final bhugtan kante ke net wajan par turant UPI/Bank mein hoga'
                  : 'Final payout calculated on weighbridge net weight'}
              </p>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-stone-950 shadow-sm hover:bg-amber-300 transition-colors cursor-pointer"
            >
              {lang === 'hi' ? 'Bechne Ki Request Bhejein' : 'Submit Sell Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
