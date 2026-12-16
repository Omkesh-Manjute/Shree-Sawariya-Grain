import React, { useState } from 'react';
import {
  FileText,
  MapPin,
  Send,
  TrendingUp,
} from 'lucide-react';
import { MandiProvider, useMandi } from './context/MandiContext';
import { Header } from './components/Header';
import { KisanRatesView } from './components/kisan/KisanRatesView';
import { KisanSellView } from './components/kisan/KisanSellView';
import { KisanOrdersView } from './components/kisan/KisanOrdersView';
import { KisanVillagesView } from './components/kisan/KisanVillagesView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { RatePosterModal } from './components/RatePosterModal';
import { MoistureLevel } from './types';

type KisanTab = 'rates' | 'sell' | 'orders' | 'villages';

const AppShell: React.FC = () => {
  const { role, lang, requests } = useMandi();
  const [kisanTab, setKisanTab] = useState<KisanTab>('rates');
  const [selectedVarietyId, setSelectedVarietyId] = useState<string | undefined>(
    undefined
  );
  const [selectedMoisture, setSelectedMoisture] = useState<MoistureLevel>('14');
  const [posterOpen, setPosterOpen] = useState(false);

  const handleSelectForSell = (varietyId: string, moisture: MoistureLevel = '14') => {
    setSelectedVarietyId(varietyId);
    setSelectedMoisture(moisture);
    setKisanTab('sell');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: {
    id: KisanTab;
    labelHi: string;
    labelEn: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    {
      id: 'rates',
      labelHi: 'Aaj Ke Bhav',
      labelEn: 'Live Rates',
      icon: TrendingUp,
    },
    {
      id: 'sell',
      labelHi: 'Dhan Becho',
      labelEn: 'Sell Now',
      icon: Send,
    },
    {
      id: 'orders',
      labelHi: 'Meri Parchi',
      labelEn: 'My Orders',
      icon: FileText,
      badge: requests.length,
    },
    {
      id: 'villages',
      labelHi: 'Gaon Network',
      labelEn: 'Villages',
      icon: MapPin,
    },
  ];

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col overflow-x-hidden">
      <Header />

      <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-3 py-4 sm:px-6">
        {role === 'kisan' ? (
          <>
            {/* Desktop / Tablet Top Sub-Nav */}
            <div className="hidden md:flex items-center gap-2 mb-4 rounded-2xl bg-white p-1.5 border border-stone-200 shadow-2xs">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = kisanTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setKisanTab(item.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{lang === 'hi' ? item.labelHi : item.labelEn}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          active
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-stone-200 text-stone-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {kisanTab === 'rates' && (
              <KisanRatesView
                onSelectForSell={handleSelectForSell}
                onOpenPoster={() => setPosterOpen(true)}
              />
            )}

            {kisanTab === 'sell' && (
              <KisanSellView
                initialVarietyId={selectedVarietyId}
                initialMoisture={selectedMoisture}
                onGoToOrders={() => {
                  setKisanTab('orders');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {kisanTab === 'orders' && <KisanOrdersView />}

            {kisanTab === 'villages' && (
              <KisanVillagesView
                onBookFromVillage={() => {
                  setKisanTab('sell');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        ) : (
          <AdminDashboard onOpenPoster={() => setPosterOpen(true)} />
        )}
      </main>

      {/* Mobile Sticky Bottom Navigation (Kisan View) */}
      {role === 'kisan' && (
        <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur-md md:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
          <div className="grid grid-cols-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = kisanTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setKisanTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    active ? 'text-emerald-800' : 'text-stone-500'
                  }`}
                >
                  {active && (
                    <span className="absolute top-0 inset-x-4 h-0.5 rounded-b bg-emerald-700" />
                  )}
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -right-2.5 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-extrabold text-stone-950">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span>{lang === 'hi' ? item.labelHi : item.labelEn}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <RatePosterModal open={posterOpen} onClose={() => setPosterOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <MandiProvider>
      <AppShell />
    </MandiProvider>
  );
}

export default App;
