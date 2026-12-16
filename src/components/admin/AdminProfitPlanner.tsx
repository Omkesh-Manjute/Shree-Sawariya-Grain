import React, { useMemo, useState } from 'react';
import { Calculator, Factory, TrendingUp, Truck } from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { formatINR } from '../../utils/format';

type ProfitMode = 'milling' | 'trading';

const DEFAULT_RICE_MAP: Record<string, number> = {
  swarna: 3520,
  'mtu-1010': 3750,
  hmt: 4540,
  'jai-shri-ram': 5100,
  chinnor: 6750,
  'sona-masoori': 4280,
};

export const AdminProfitPlanner: React.FC = () => {
  const { rates, requests, profile, lang } = useMandi();
  const paddyRates = rates.filter((r) => r.category === 'paddy');

  const [selectedId, setSelectedId] = useState<string>(
    paddyRates[0]?.id ?? 'swarna'
  );
  const [mode, setMode] = useState<ProfitMode>('milling');
  const [lotQuintals, setLotQuintals] = useState<string>('100');

  // Editable parameters
  const [recoveryPct, setRecoveryPct] = useState<string>('67');
  const [riceSaleRate, setRiceSaleRate] = useState<string>(
    String(DEFAULT_RICE_MAP[paddyRates[0]?.id ?? 'swarna'] ?? 3600)
  );
  const [byProductIncome, setByProductIncome] = useState<string>('200');
  const [millingCost, setMillingCost] = useState<string>('85');
  const [transportCost, setTransportCost] = useState<string>('45');
  const [directResaleRate, setDirectResaleRate] = useState<string>('2510');
  const [brokerCommission, setBrokerCommission] = useState<string>('55');

  const selectedPaddy =
    paddyRates.find((r) => r.id === selectedId) ?? paddyRates[0];

  const handleVarietyChange = (nextId: string) => {
    setSelectedId(nextId);
    const item = paddyRates.find((r) => r.id === nextId);
    if (item) {
      setRiceSaleRate(String(DEFAULT_RICE_MAP[nextId] ?? Math.round(item.todayRate * 1.52)));
      setDirectResaleRate(String(item.todayRate + 130));
    }
  };

  const buyRate = (selectedPaddy?.todayRate ?? 0) + profile.appBookingBonus;
  const qtl = Math.max(1, Number(lotQuintals) || 1);
  const transport = Math.max(0, Number(transportCost) || 0);
  const rec = Math.min(80, Math.max(40, Number(recoveryPct) || 67));
  const riceSell = Math.max(0, Number(riceSaleRate) || 0);
  const byProd = Math.max(0, Number(byProductIncome) || 0);
  const millCost = Math.max(0, Number(millingCost) || 0);
  const directSell = Math.max(0, Number(directResaleRate) || 0);
  const brokerFee = Math.max(0, Number(brokerCommission) || 0);

  // Per Quintal Economics
  const millingRevenuePerQtl = (rec / 100) * riceSell + byProd;
  const millingTotalCostPerQtl = buyRate + millCost + transport;
  const millingNetPerQtl = Math.round(millingRevenuePerQtl - millingTotalCostPerQtl);

  const tradingNetPerQtl = Math.round(directSell - (buyRate + transport));

  const activeNetPerQtl = mode === 'milling' ? millingNetPerQtl : tradingNetPerQtl;
  const totalLotProfit = activeNetPerQtl * qtl;
  const brokerSavedPerQtl = Math.max(0, brokerFee - profile.appBookingBonus);

  // Live pipeline breakdown across active requests
  const pipelineRows = useMemo(() => {
    return requests
      .filter((r) => r.status !== 'rejected')
      .map((r) => {
        const estRiceRate =
          DEFAULT_RICE_MAP[r.varietyId] ?? Math.round(r.quotedRate * 1.52);
        const revPerQtl =
          mode === 'milling'
            ? (rec / 100) * estRiceRate + byProd
            : r.quotedRate + 130;
        const costPerQtl =
          r.quotedRate + transport + (mode === 'milling' ? millCost : 0);
        const netPerQtl = Math.round(revPerQtl - costPerQtl);
        const qty = r.netQuintals ?? r.estimatedQuintals;
        return {
          ...r,
          qty,
          netPerQtl,
          totalNetProfit: Math.round(netPerQtl * qty),
        };
      });
  }, [requests, mode, rec, byProd, transport, millCost]);

  const totalPipelineProfit = pipelineRows.reduce(
    (sum, r) => sum + r.totalNetProfit,
    0
  );

  return (
    <div className="space-y-4 w-full max-w-full min-w-0">
      {/* Header + Mode Switch */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3 w-full max-w-full min-w-0 overflow-hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-extrabold text-stone-900 flex items-center gap-1.5">
              <Calculator className="h-4 w-4 text-emerald-700" />
              <span>
                {lang === 'hi'
                  ? 'Munafa (Profit & Margin) Calculator'
                  : 'Procurement Profit & Margin Planner'}
              </span>
            </h3>
            <p className="text-xs text-stone-500">
              {lang === 'hi'
                ? 'Dhan kharid kar Chawal milling ya seedha resale mein har quintal par kitna shuddh munafa bachega.'
                : 'Calculate net margin per quintal across milling & direct trading after transport and bonus.'}
            </p>
          </div>

          <div className="flex rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setMode('milling')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                mode === 'milling'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Factory className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'Milling (Chawal)' : 'Milling'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('trading')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                mode === 'trading'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Truck className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'Seedha Trading' : 'Direct Trade'}</span>
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 min-w-0">
          <div className="col-span-2 min-w-0 w-full max-w-full">
            <label className="block text-[11px] font-bold text-stone-600 mb-1">
              Dhan Variety (Buy: {formatINR(buyRate)}/Qtl)
            </label>
            <select
              value={selectedId}
              onChange={(e) => handleVarietyChange(e.target.value)}
              className="block w-full max-w-full min-w-0 truncate rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900"
            >
              {paddyRates.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {formatINR(r.todayRate)}/Qtl
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">
              Lot Size (Quintals)
            </label>
            <input
              type="number"
              min={1}
              value={lotQuintals}
              onChange={(e) => setLotQuintals(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">
              Bhada + Hamali (Rs/Qtl)
            </label>
            <input
              type="number"
              min={0}
              value={transportCost}
              onChange={(e) => setTransportCost(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
            />
          </div>

          {mode === 'milling' ? (
            <>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Chawal Recovery (%)
                </label>
                <input
                  type="number"
                  min={40}
                  max={80}
                  value={recoveryPct}
                  onChange={(e) => setRecoveryPct(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Chawal Bikri Rate (Rs/Qtl)
                </label>
                <input
                  type="number"
                  min={0}
                  value={riceSaleRate}
                  onChange={(e) => setRiceSaleRate(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Konda/Tuta/Bhusa (Rs/Qtl)
                </label>
                <input
                  type="number"
                  min={0}
                  value={byProductIncome}
                  onChange={(e) => setByProductIncome(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Milling Kharch (Rs/Qtl)
                </label>
                <input
                  type="number"
                  min={0}
                  value={millingCost}
                  onChange={(e) => setMillingCost(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
                />
              </div>
            </>
          ) : (
            <>
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Bada Mill / Mandi Sale Rate (Rs/Qtl)
                </label>
                <input
                  type="number"
                  min={0}
                  value={directResaleRate}
                  onChange={(e) => setDirectResaleRate(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Purana Broker Commission (Rs/Qtl)
                </label>
                <input
                  type="number"
                  min={0}
                  value={brokerCommission}
                  onChange={(e) => setBrokerCommission(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
                />
              </div>
            </>
          )}
        </div>

        {/* Live Result Cards */}
        <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
          <div
            className={`rounded-xl p-3.5 text-white ${
              activeNetPerQtl >= 0 ? 'bg-emerald-900' : 'bg-red-800'
            }`}
          >
            <p className="text-[11px] font-semibold text-emerald-200">
              {lang === 'hi' ? 'Shuddh Munafa / Quintal' : 'Net Profit / Quintal'}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-300">
              {formatINR(activeNetPerQtl)}
            </p>
            <p className="text-[11px] text-emerald-100 mt-0.5">
              {mode === 'milling'
                ? `Aamad: ${formatINR(millingRevenuePerQtl)} | Kharch: ${formatINR(millingTotalCostPerQtl)}`
                : `Bikri: ${formatINR(directSell)} | Kharch: ${formatINR(buyRate + transport)}`}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
            <p className="text-[11px] font-semibold text-emerald-900">
              {qtl} Quintal Lot Par Kul Munafa
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-800">
              {formatINR(totalLotProfit)}
            </p>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              {mode === 'milling'
                ? `${((qtl * rec) / 100).toFixed(1)} Qtl Chawal Output`
                : 'Quick cash turnaround'}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
            <p className="text-[11px] font-semibold text-amber-900">
              Bicholiya Commission Bachat
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-800">
              {formatINR(brokerSavedPerQtl)}/Qtl
            </p>
            <p className="text-[11px] text-amber-700 mt-0.5">
              {qtl} Qtl par extra bachat: {formatINR(brokerSavedPerQtl * qtl)}
            </p>
          </div>
        </div>
      </div>

      {/* Live Pipeline Profit Table */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-700" />
            <h4 className="text-sm font-extrabold text-stone-900">
              {lang === 'hi'
                ? 'Maujooda Kisan Requests Se Anumanit Munafa'
                : 'Estimated Profit From Active Requests'}
            </h4>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
            Total Pipeline Profit: {formatINR(totalPipelineProfit)}
          </span>
        </div>

        <div className="space-y-2">
          {pipelineRows.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-stone-50 px-3 py-2.5 text-xs"
            >
              <div>
                <p className="font-bold text-stone-900">
                  {row.farmerName} ({row.village}) — {row.varietyName}
                </p>
                <p className="text-[11px] text-stone-500">
                  {row.qty} Qtl • Buy: {formatINR(row.quotedRate)}/Qtl • Status:{' '}
                  <span className="uppercase font-semibold">{row.status}</span>
                </p>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-extrabold ${
                    row.totalNetProfit >= 0 ? 'text-emerald-800' : 'text-red-700'
                  }`}
                >
                  {formatINR(row.totalNetProfit)}
                </p>
                <p className="text-[10px] text-stone-500">
                  ({formatINR(row.netPerQtl)}/Qtl net)
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
