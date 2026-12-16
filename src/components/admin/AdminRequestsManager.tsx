import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Phone,
  Scale,
  Truck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { RequestStatus, SellRequest } from '../../types';
import { formatDateTime, formatINR } from '../../utils/format';

export const AdminRequestsManager: React.FC = () => {
  const { requests, updateRequest, lang } = useMandi();
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'schedule' | 'weigh' | 'pay' | null>(
    null
  );

  // Schedule form
  const [pickupDate, setPickupDate] = useState('Kal Subah 9:00 AM');
  const [vehicleNote, setVehicleNote] = useState('Tata 407 / Eicher');

  // Weighbridge form
  const [grossKg, setGrossKg] = useState('4500');
  const [tareKg, setTareKg] = useState('1500');
  const [deduction, setDeduction] = useState('0');

  // Payment form
  const [payMode, setPayMode] = useState<'UPI' | 'Bank Transfer' | 'Cash'>('UPI');
  const [payRef, setPayRef] = useState('');

  // Village-wise route summary for active pickups
  const villageSummary = useMemo(() => {
    const map = new Map<string, { count: number; qtl: number }>();
    requests
      .filter(
        (r) =>
          (r.status === 'pending' ||
            r.status === 'accepted' ||
            r.status === 'scheduled') &&
          r.deliveryMode === 'pickup'
      )
      .forEach((r) => {
        const prev = map.get(r.village) ?? { count: 0, qtl: 0 };
        map.set(r.village, {
          count: prev.count + 1,
          qtl: prev.qtl + r.estimatedQuintals,
        });
      });
    return Array.from(map.entries());
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'all') return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  const handleAccept = (req: SellRequest) => {
    const tokenNo = `TKN-${19 + requests.length}`;
    updateRequest(req.id, { status: 'accepted', tokenNo });
  };

  const handleReject = (req: SellRequest) => {
    updateRequest(req.id, { status: 'rejected' });
  };

  const openActionModal = (
    req: SellRequest,
    type: 'schedule' | 'weigh' | 'pay'
  ) => {
    setActiveActionId(req.id);
    setActionType(type);
    if (type === 'weigh') {
      const estKg = Math.round(req.estimatedQuintals * 100);
      setTareKg('1500');
      setGrossKg(String(1500 + estKg));
      setDeduction('0');
    }
    if (type === 'pay') {
      setPayMode('UPI');
      setPayRef(`UPI-${Math.floor(10000000 + Math.random() * 89999999)}`);
    }
  };

  const handleSaveSchedule = (req: SellRequest) => {
    const tokenNo = req.tokenNo || `TKN-${19 + requests.length}`;
    updateRequest(req.id, {
      status: 'scheduled',
      pickupDate: pickupDate.trim() || 'Kal Subah',
      vehicleNote: vehicleNote.trim(),
      tokenNo,
    });
    setActiveActionId(null);
    setActionType(null);
  };

  const handleSaveWeigh = (req: SellRequest) => {
    const g = Math.max(0, Number(grossKg) || 0);
    const t = Math.max(0, Number(tareKg) || 0);
    const ded = Math.max(0, Number(deduction) || 0);
    const netQtl = Math.max(0, Number(((g - t) / 100).toFixed(2)));
    const finalAmt = Math.max(0, Math.round(netQtl * req.quotedRate - ded));
    const parchiNo = `KP-2026-${Math.floor(890 + Math.random() * 100)}`;

    updateRequest(req.id, {
      status: 'weighed',
      parchiNo,
      grossWeightKg: g,
      tareWeightKg: t,
      netQuintals: netQtl,
      qualityDeduction: ded,
      finalAmount: finalAmt,
      paymentStatus: 'unpaid',
    });
    setActiveActionId(null);
    setActionType(null);
  };

  const handleSavePay = (req: SellRequest) => {
    updateRequest(req.id, {
      status: 'paid',
      paymentStatus: 'paid',
      paymentMode: payMode,
      paymentRef: payRef.trim() || 'PAID-DIRECT',
    });
    setActiveActionId(null);
    setActionType(null);
  };

  return (
    <div className="space-y-4">
      {/* Village Pickup Route Planner */}
      {villageSummary.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-amber-800" />
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-amber-950">
              {lang === 'hi'
                ? 'Gaon-Wise Pickup Route Summary (Gaadi Bhejne Ke Liye)'
                : 'Village-Wise Pickup Route Summary'}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {villageSummary.map(([village, info]) => (
              <div
                key={village}
                className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs border border-amber-200 shadow-2xs"
              >
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                <span className="font-bold text-stone-900">{village}:</span>
                <span className="font-extrabold text-emerald-800">
                  {info.qtl} Qtl
                </span>
                <span className="text-stone-500">({info.count} req)</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Status Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'all', label: lang === 'hi' ? 'Sabhi' : 'All' },
            { id: 'pending', label: lang === 'hi' ? 'Nayi' : 'Pending' },
            { id: 'accepted', label: lang === 'hi' ? 'Accepted' : 'Accepted' },
            { id: 'scheduled', label: lang === 'hi' ? 'Pickup Tay' : 'Scheduled' },
            { id: 'weighed', label: lang === 'hi' ? 'Tulaai Puri' : 'Weighed' },
            { id: 'paid', label: lang === 'hi' ? 'Paid' : 'Paid' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setStatusFilter(f.id)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
              statusFilter === f.id
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Request Cards */}
      <div className="space-y-3">
        {filteredRequests.map((req) => (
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
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700">
                    {req.status}
                  </span>
                  {req.tokenNo && (
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                      {req.tokenNo}
                    </span>
                  )}
                </div>
                <h4 className="mt-1 text-sm font-extrabold text-stone-900">
                  {req.farmerName} —{' '}
                  <span className="text-emerald-800">{req.village}</span>
                </h4>
                <p className="text-xs text-stone-600">
                  {req.varietyName} • {req.estimatedQuintals} Qtl (
                  {req.estimatedBags} Bori) • {req.moistureLevel}% Nami
                </p>
                <p className="text-[11px] text-stone-400">
                  {formatDateTime(req.createdAt, lang)} •{' '}
                  {req.deliveryMode === 'pickup' ? 'Gaon Pickup' : 'Godown Drop'}
                </p>
              </div>

              <div className="text-right">
                <p className="text-lg font-extrabold text-emerald-800">
                  {formatINR(req.finalAmount ?? req.estimatedAmount)}
                </p>
                <p className="text-[11px] text-stone-500">
                  {formatINR(req.quotedRate)}/Qtl
                </p>
                <a
                  href={`tel:${req.phone.replace(/\s+/g, '')}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                >
                  <Phone className="h-3 w-3" />
                  {req.phone}
                </a>
              </div>
            </div>

            {/* Workflow Action Buttons */}
            <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-3">
              {req.status === 'pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleAccept(req)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Accept & Token</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openActionModal(req, 'schedule')}
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    <span>Schedule Pickup</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReject(req)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                </>
              )}

              {(req.status === 'accepted' || req.status === 'scheduled') && (
                <>
                  {req.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => openActionModal(req, 'schedule')}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-800 hover:bg-stone-50 cursor-pointer"
                    >
                      <Truck className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Assign Vehicle</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openActionModal(req, 'weigh')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    <span>Enter Kanta Parchi</span>
                  </button>
                </>
              )}

              {req.status === 'weighed' && (
                <button
                  type="button"
                  onClick={() => openActionModal(req, 'pay')}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  <span>
                    Record Payment ({formatINR(req.finalAmount ?? 0)})
                  </span>
                </button>
              )}

              {req.status === 'paid' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Parchi {req.parchiNo} • Paid ({req.paymentMode} •{' '}
                  {req.paymentRef})
                </span>
              )}
            </div>

            {/* Inline Action Panels */}
            {activeActionId === req.id && actionType === 'schedule' && (
              <div className="rounded-xl bg-stone-50 p-3 border border-stone-200 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">
                  Pickup Time & Gaadi Details
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    placeholder="Pickup Date & Time"
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium"
                  />
                  <input
                    type="text"
                    value={vehicleNote}
                    onChange={(e) => setVehicleNote(e.target.value)}
                    placeholder="Vehicle No. / Driver"
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveActionId(null)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSchedule(req)}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Confirm Schedule
                  </button>
                </div>
              </div>
            )}

            {activeActionId === req.id && actionType === 'weigh' && (
              <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-200 space-y-2.5">
                <p className="text-xs font-bold text-emerald-950">
                  Digital Kanta Tulaai Entry
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      Gross (Kg)
                    </label>
                    <input
                      type="number"
                      value={grossKg}
                      onChange={(e) => setGrossKg(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      Tare (Kg)
                    </label>
                    <input
                      type="number"
                      value={tareKg}
                      onChange={(e) => setTareKg(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      Katauti (Rs)
                    </label>
                    <input
                      type="number"
                      value={deduction}
                      onChange={(e) => setDeduction(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                  <span>
                    Net:{' '}
                    {Math.max(
                      0,
                      ((Number(grossKg) || 0) - (Number(tareKg) || 0)) / 100
                    ).toFixed(2)}{' '}
                    Qtl
                  </span>
                  <span>
                    Final:{' '}
                    {formatINR(
                      Math.max(
                        0,
                        (((Number(grossKg) || 0) - (Number(tareKg) || 0)) / 100) *
                          req.quotedRate -
                          (Number(deduction) || 0)
                      )
                    )}
                  </span>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveActionId(null)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveWeigh(req)}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Generate Kanta Parchi
                  </button>
                </div>
              </div>
            )}

            {activeActionId === req.id && actionType === 'pay' && (
              <div className="rounded-xl bg-stone-50 p-3 border border-stone-200 space-y-2.5">
                <p className="text-xs font-bold text-stone-900">
                  Payment Confirmation ({formatINR(req.finalAmount ?? 0)})
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    value={payMode}
                    onChange={(e) =>
                      setPayMode(e.target.value as 'UPI' | 'Bank Transfer' | 'Cash')
                    }
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold"
                  >
                    <option value="UPI">UPI Instant</option>
                    <option value="Bank Transfer">NEFT / IMPS Bank</option>
                    <option value="Cash">Cash</option>
                  </select>
                  <input
                    type="text"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    placeholder="Transaction / UTR Ref"
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveActionId(null)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSavePay(req)}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Mark Paid
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};
