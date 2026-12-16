import React, { useState } from 'react';
import {
  Calculator,
  ClipboardList,
  IndianRupee,
  MapPin,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useMandi } from '../../context/MandiContext';
import { formatINR } from '../../utils/format';
import { AdminRateEditor } from './AdminRateEditor';
import { AdminRequestsManager } from './AdminRequestsManager';
import { AdminProfitPlanner } from './AdminProfitPlanner';

interface AdminDashboardProps {
  onOpenPoster: () => void;
}

type AdminTab = 'rates' | 'requests' | 'profit' | 'villages' | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onOpenPoster,
}) => {
  const {
    profile,
    updateProfile,
    requests,
    villages,
    addVillage,
    resetDemoData,
    lang,
  } = useMandi();

  const [tab, setTab] = useState<AdminTab>('rates');
  const [savedSettings, setSavedSettings] = useState(false);

  // Add village form
  const [vName, setVName] = useState('');
  const [vDist, setVDist] = useState('12');
  const [vSahayak, setVSahayak] = useState('');
  const [vPhone, setVPhone] = useState('');
  const [vDay, setVDay] = useState('Kal Subah 9:00 AM');

  // KPI calculations
  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const activePipelineQtl = requests
    .filter(
      (r) =>
        r.status === 'pending' ||
        r.status === 'accepted' ||
        r.status === 'scheduled'
    )
    .reduce((sum, r) => sum + r.estimatedQuintals, 0);
  const unpaidAmount = requests
    .filter((r) => r.status === 'weighed' && r.paymentStatus !== 'paid')
    .reduce((sum, r) => sum + (r.finalAmount ?? 0), 0);
  const totalFarmers = villages.reduce((sum, v) => sum + v.farmersCount, 0);

  const handleAddVillage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim() || !vSahayak.trim()) return;
    addVillage({
      name: vName.trim(),
      distanceKm: Math.max(1, Number(vDist) || 10),
      sahayakName: vSahayak.trim(),
      sahayakPhone: vPhone.trim() || '98260 00000',
      farmersCount: 15,
      nextPickupDay: vDay.trim() || 'Kal Subah',
    });
    setVName('');
    setVSahayak('');
    setVPhone('');
  };

  return (
    <div className="space-y-4 pb-12 w-full max-w-full min-w-0">
      {/* KPI Strip */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-semibold">
              {lang === 'hi' ? 'Nayi Requests' : 'Pending Leads'}
            </span>
            <ClipboardList className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-stone-900">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-semibold">
              {lang === 'hi' ? 'Aane Wala Maal' : 'Incoming Stock'}
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-emerald-800">
            {activePipelineQtl} <span className="text-xs font-bold">Qtl</span>
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-semibold">
              {lang === 'hi' ? 'Bhugtan Baaki' : 'Unpaid Balance'}
            </span>
            <IndianRupee className="h-4 w-4 text-purple-700" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-stone-900">
            {formatINR(unpaidAmount)}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-semibold">
              {lang === 'hi' ? 'Jude Gaon / Kisan' : 'Villages / Farmers'}
            </span>
            <Users className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-stone-900">
            {villages.length} / {totalFarmers}+
          </p>
        </div>
      </section>

      {/* Admin Sub-Navigation */}
      <nav className="flex flex-wrap md:flex-nowrap w-full max-w-full gap-1.5 rounded-2xl bg-stone-200/80 p-1.5">
        {(
          [
            {
              id: 'rates',
              label: lang === 'hi' ? 'Rate Update' : 'Rates',
              icon: TrendingUp,
            },
            {
              id: 'requests',
              label:
                lang === 'hi'
                  ? `Kisan Requests (${requests.length})`
                  : `Requests (${requests.length})`,
              icon: ClipboardList,
            },
            {
              id: 'profit',
              label: lang === 'hi' ? 'Profit & Margin' : 'Profit & Margin',
              icon: Calculator,
            },
            {
              id: 'villages',
              label: lang === 'hi' ? 'Gaon Network' : 'Villages',
              icon: MapPin,
            },
            {
              id: 'settings',
              label: lang === 'hi' ? 'Firm & Licence' : 'Firm Settings',
              icon: Settings,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 min-w-[calc(50%-0.375rem)] md:min-w-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Tab Content */}
      {tab === 'rates' && <AdminRateEditor onOpenPoster={onOpenPoster} />}

      {tab === 'requests' && <AdminRequestsManager />}

      {tab === 'profit' && <AdminProfitPlanner />}

      {tab === 'villages' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddVillage}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3"
          >
            <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-emerald-700" />
              <span>
                {lang === 'hi'
                  ? 'Naya Gaon aur Gaon Sahayak Jodein'
                  : 'Connect New Village & Coordinator'}
              </span>
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                required
                value={vName}
                onChange={(e) => setVName(e.target.value)}
                placeholder="Gaon Ka Naam"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              />
              <input
                type="number"
                value={vDist}
                onChange={(e) => setVDist(e.target.value)}
                placeholder="Doori (Km)"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              />
              <input
                type="text"
                required
                value={vSahayak}
                onChange={(e) => setVSahayak(e.target.value)}
                placeholder="Gaon Sahayak Ka Naam"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              />
              <input
                type="tel"
                value={vPhone}
                onChange={(e) => setVPhone(e.target.value)}
                placeholder="Sahayak Phone"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              />
              <input
                type="text"
                value={vDay}
                onChange={(e) => setVDay(e.target.value)}
                placeholder="Agli Gaadi ka Din/Time"
                className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
              >
                {lang === 'hi' ? 'Gaon Jodein' : 'Add Village'}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {villages.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs flex items-center justify-between gap-2"
              >
                <div>
                  <h4 className="text-sm font-extrabold text-stone-900">
                    {v.name} ({v.distanceKm} km)
                  </h4>
                  <p className="text-xs text-stone-600">
                    Sahayak: {v.sahayakName} • {v.sahayakPhone}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                    Pickup: {v.nextPickupDay}
                  </p>
                </div>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-800">
                  {v.farmersCount} Kisan
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
              <h3 className="text-base font-extrabold text-stone-900">
                {lang === 'hi'
                  ? 'Aapki Firm, Mandi Licence & Rules'
                  : 'Firm, Licence & Procurement Rules'}
              </h3>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-[11px] font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Firm / Rice Mill Name
              </label>
              <input
                type="text"
                value={profile.firmName}
                onChange={(e) => updateProfile({ firmName: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Mandi Licence Number
              </label>
              <input
                type="text"
                value={profile.licenceNo}
                onChange={(e) => updateProfile({ licenceNo: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => updateProfile({ phone: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                WhatsApp Number (91xxxxxxxxxx)
              </label>
              <input
                type="text"
                value={profile.whatsapp}
                onChange={(e) => updateProfile({ whatsapp: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Mandi / Godown Location
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => updateProfile({ location: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Min Quintals for Free Pickup
              </label>
              <input
                type="number"
                value={profile.pickupMinQuintal}
                onChange={(e) =>
                  updateProfile({
                    pickupMinQuintal: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                App Booking Bonus (Rs / Qtl)
              </label>
              <input
                type="number"
                value={profile.appBookingBonus}
                onChange={(e) =>
                  updateProfile({
                    appBookingBonus: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Today Announcement for Farmers
              </label>
              <textarea
                rows={2}
                value={profile.announcement}
                onChange={(e) => updateProfile({ announcement: e.target.value })}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedSettings ? (
              <span className="text-xs font-bold text-emerald-700">
                Changes auto-saved!
              </span>
            ) : (
              <span className="text-xs text-stone-400">
                Changes save automatically to your browser
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSavedSettings(true);
                setTimeout(() => setSavedSettings(false), 2000);
              }}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
