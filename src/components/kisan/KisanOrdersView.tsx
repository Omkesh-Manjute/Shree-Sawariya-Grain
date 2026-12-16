import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Scale,
  Search,
  Truck,
  Wallet,
} from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { RequestStatus, SellRequest } from '../../types';
import { formatDateTime, formatINR } from '../../utils/format';

const STATUS_BADGE: Record<
  RequestStatus,
  { hi: string; en: string; cls: string }
> = {
  pending: {
    hi: 'Nayi Request',
    en: 'Pending Review',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  accepted: {
    hi: 'Token Jari',
    en: 'Accepted / Token',
    cls: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  scheduled: {
    hi: 'Pickup Tay',
    en: 'Pickup Scheduled',
    cls: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  weighed: {
    hi: 'Tulaai Puri',
    en: 'Weighed (Parchi Ready)',
    cls: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  paid: {
    hi: 'Bhugtan Pura',
    en: 'Paid',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  rejected: {
    hi: 'Radd',
    en: 'Cancelled',
    cls: 'bg-red-50 text-red-700 border-red-200',
  },
};

export const KisanOrdersView: React.FC = () => {
  const { requests, profile, lang } = useMandi();
  const [query, setQuery] = useState('');
  const [selectedParchi, setSelectedParchi] = useState<SellRequest | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return requests;
    const q = query.toLowerCase();
    return requests.filter(
      (r) =>
        r.farmerName.toLowerCase().includes(q) ||
        r.phone.includes(q) ||
        r.village.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }, [requests, query]);

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-stone-900 sm:text-lg">
            {lang === 'hi'
              ? 'Meri Bikri & Digital Kanta Parchi'
              : 'My Sell Requests & Weighbridge Receipts'}
          </h2>
          <p className="text-xs text-stone-500">
            {lang === 'hi'
              ? 'Apna naam, gaon ya mobile number likhkar request aur payment status dekhein.'
              : 'Search by name, village, mobile, or Request ID to track status and receipts.'}
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'Naam, Gaon, ya Request ID khojein...'
                : 'Search farmer, village, phone, or ID...'
            }
            className="w-full rounded-xl border border-stone-200 bg-stone-50 pl-9 pr-3 py-2 text-xs font-medium text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((req) => {
          const badge = STATUS_BADGE[req.status];
          return (
            <article
              key={req.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-extrabold text-stone-900">
                      {req.id}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}
                    >
                      {lang === 'hi' ? badge.hi : badge.en}
                    </span>
                    {req.tokenNo && (
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-700">
                        Token: {req.tokenNo}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-stone-900">
                    {req.farmerName} •{' '}
                    <span className="text-emerald-800">{req.village}</span>
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    {formatDateTime(req.createdAt, lang)} • {req.phone}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-emerald-800">
                    {formatINR(req.finalAmount ?? req.estimatedAmount)}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {req.netQuintals
                      ? `${req.netQuintals} Qtl (Net)`
                      : `${req.estimatedQuintals} Qtl (Est.)`}{' '}
                    • {formatINR(req.quotedRate)}/Qtl
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-50 px-3 py-2 text-xs border border-stone-200/70">
                <div className="flex items-center gap-2 text-stone-700 font-medium">
                  {req.deliveryMode === 'pickup' ? (
                    <Truck className="h-4 w-4 text-emerald-700 shrink-0" />
                  ) : (
                    <Clock className="h-4 w-4 text-emerald-700 shrink-0" />
                  )}
                  <span>
                    {req.varietyName} —{' '}
                    {req.pickupDate
                      ? `${req.pickupDate} (${req.vehicleNote || 'Pickup'})`
                      : req.deliveryMode === 'pickup'
                        ? lang === 'hi'
                          ? 'Gaon Pickup'
                          : 'Village Pickup'
                        : lang === 'hi'
                          ? 'Godown Delivery'
                          : 'Godown Drop'}
                  </span>
                </div>

                {(req.status === 'weighed' || req.status === 'paid') && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedParchi(selectedParchi?.id === req.id ? null : req)
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>
                      {selectedParchi?.id === req.id
                        ? lang === 'hi'
                          ? 'Band Karein'
                          : 'Hide Parchi'
                        : lang === 'hi'
                          ? 'Kanta Parchi Dekhein'
                          : 'View Parchi'}
                    </span>
                  </button>
                )}
              </div>

              {/* Expanded Digital Kanta Parchi */}
              {selectedParchi?.id === req.id && (
                <div className="rounded-xl border-2 border-dashed border-emerald-700/40 bg-emerald-50/50 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                    <div className="flex items-center gap-1.5 font-extrabold text-emerald-950">
                      <Scale className="h-4 w-4 text-emerald-700" />
                      <span>
                        DIGITAL KANTA PARCHI ({req.parchiNo || 'KP-AUTO'})
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-stone-600">
                      {profile.firmName}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-lg bg-white p-2 border border-emerald-100">
                      <p className="text-[10px] text-stone-500">Gross Weight</p>
                      <p className="font-bold text-stone-900">
                        {req.grossWeightKg ?? '-'} Kg
                      </p>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-emerald-100">
                      <p className="text-[10px] text-stone-500">Tare (Gaadi/Bori)</p>
                      <p className="font-bold text-stone-900">
                        {req.tareWeightKg ?? '-'} Kg
                      </p>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-emerald-100">
                      <p className="text-[10px] text-stone-500">Net Wajan</p>
                      <p className="font-extrabold text-emerald-800">
                        {req.netQuintals ?? '-'} Qtl
                      </p>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-emerald-100">
                      <p className="text-[10px] text-stone-500">Katauti (Ded.)</p>
                      <p className="font-bold text-stone-900">
                        {formatINR(req.qualityDeduction ?? 0)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 border border-emerald-200">
                    <div className="flex items-center gap-1.5">
                      {req.paymentStatus === 'paid' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Wallet className="h-4 w-4 text-amber-600" />
                      )}
                      <span className="font-bold text-stone-900">
                        {req.paymentStatus === 'paid'
                          ? `Paid via ${req.paymentMode} (${req.paymentRef})`
                          : lang === 'hi'
                            ? 'Payment Processing (Jald Transfer Hoga)'
                            : 'Payment Pending'}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold text-emerald-800">
                      Total: {formatINR(req.finalAmount ?? 0)}
                    </span>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
