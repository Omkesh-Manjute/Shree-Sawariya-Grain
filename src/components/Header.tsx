import React from 'react';
import { ShieldCheck, Sprout, Store, Languages } from 'lucide-react';
import { useMandi } from '../context/MandiContext';

export const Header: React.FC = () => {
  const { role, setRole, lang, setLang, profile, requests } = useMandi();
  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <header className="sticky top-0 z-40 bg-emerald-900 text-white shadow-md">
      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Brand + Licence Identity */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 border border-emerald-500/40">
              <Sprout className="h-5 w-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">
                  {profile.firmName}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-800 px-2 py-0.5 text-[11px] font-medium text-emerald-100 border border-emerald-600/50">
                  <ShieldCheck className="h-3 w-3 text-amber-300" />
                  {profile.licenceNo}
                </span>
              </div>
              <p className="truncate text-[11px] text-emerald-200">
                {lang === 'hi'
                  ? `Licensed Direct Buyer • ${profile.licenceNo}`
                  : `Licensed Direct Procurement • ${profile.licenceNo}`}
              </p>
            </div>
          </div>

          {/* Controls: Language + Role Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-800/90 px-2.5 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700 border border-emerald-600/40 transition-colors cursor-pointer"
              title="Switch Language"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'HI' : 'EN'}</span>
            </button>

            <div className="flex rounded-lg bg-emerald-950/70 p-0.5 border border-emerald-700/50">
              <button
                type="button"
                onClick={() => setRole('kisan')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  role === 'kisan'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-200 hover:text-white'
                }`}
              >
                <Sprout className="h-3.5 w-3.5" />
                <span>{lang === 'hi' ? 'Kisan' : 'Farmer'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  role === 'admin'
                    ? 'bg-amber-400 text-stone-950 shadow-sm'
                    : 'text-emerald-200 hover:text-white'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                <span>{lang === 'hi' ? 'Vyapari Admin' : 'Buyer Admin'}</span>
                {pendingCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      role === 'admin'
                        ? 'bg-stone-900 text-amber-300'
                        : 'bg-amber-400 text-stone-950'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
