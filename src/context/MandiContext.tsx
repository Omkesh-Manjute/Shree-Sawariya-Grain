import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppRole,
  BuyerProfile,
  Language,
  MoistureLevel,
  RateItem,
  SellRequest,
  VillageInfo,
} from '../types';
import {
  INITIAL_BUYER_PROFILE,
  INITIAL_RATES,
  INITIAL_REQUESTS,
  INITIAL_VILLAGES,
} from '../data/initialData';

const STORAGE_KEY = 'shree_sawariya_grain_v1';

interface PersistedState {
  profile: BuyerProfile;
  rates: RateItem[];
  requests: SellRequest[];
  villages: VillageInfo[];
}

interface MandiContextValue {
  role: AppRole;
  setRole: (role: AppRole) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  profile: BuyerProfile;
  updateProfile: (patch: Partial<BuyerProfile>) => void;
  rates: RateItem[];
  updateRate: (id: string, patch: Partial<RateItem>) => void;
  publishAllRates: (updatedRates: RateItem[]) => void;
  addVariety: (item: Omit<RateItem, 'id'>) => void;
  requests: SellRequest[];
  submitSellRequest: (
    req: Omit<SellRequest, 'id' | 'status' | 'createdAt'>
  ) => SellRequest;
  updateRequest: (id: string, patch: Partial<SellRequest>) => void;
  villages: VillageInfo[];
  addVillage: (v: Omit<VillageInfo, 'id'>) => void;
  getRateForMoisture: (item: RateItem, moisture: MoistureLevel) => number;
  resetDemoData: () => void;
}

const MandiContext = createContext<MandiContextValue | null>(null);

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed.profile && Array.isArray(parsed.rates) && Array.isArray(parsed.requests)) {
        const defaultMap = new Map(INITIAL_RATES.map((r) => [r.id, r]));
        const hydratedRates = parsed.rates.map((r) => {
          const def = defaultMap.get(r.id);
          if (!def) return r;
          return {
            ...r,
            imageUrl: r.imageUrl ?? def.imageUrl,
            sampleCaption: r.sampleCaption ?? def.sampleCaption,
          };
        });
        return {
          ...parsed,
          rates: hydratedRates,
        };
      }
    }
  } catch {
    // Fallback to initial seed data
  }
  return {
    profile: INITIAL_BUYER_PROFILE,
    rates: INITIAL_RATES,
    requests: INITIAL_REQUESTS,
    villages: INITIAL_VILLAGES,
  };
}

export const MandiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<AppRole>('kisan');
  const [lang, setLang] = useState<Language>('hi');
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsers
    }
  }, [state]);

  const updateProfile = (patch: Partial<BuyerProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const updateRate = (id: string, patch: Partial<RateItem>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ratesUpdatedAt: new Date().toISOString(),
      },
      rates: prev.rates.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const publishAllRates = (updatedRates: RateItem[]) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ratesUpdatedAt: new Date().toISOString(),
      },
      rates: updatedRates,
    }));
  };

  const addVariety = (item: Omit<RateItem, 'id'>) => {
    const newId = `${item.category}-${Date.now().toString(36)}`;
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ratesUpdatedAt: new Date().toISOString() },
      rates: [{ ...item, id: newId }, ...prev.rates],
    }));
  };

  const getRateForMoisture = (item: RateItem, moisture: MoistureLevel) => {
    if (moisture === '14') return item.todayRate;
    if (moisture === '16') return item.moisture16Rate;
    return item.moisture18Rate;
  };

  const submitSellRequest = (
    req: Omit<SellRequest, 'id' | 'status' | 'createdAt'>
  ): SellRequest => {
    const num = 1046 + state.requests.length;
    const newReq: SellRequest = {
      ...req,
      id: `REQ-${num}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
    }));
    return newReq;
  };

  const updateRequest = (id: string, patch: Partial<SellRequest>) => {
    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const addVillage = (v: Omit<VillageInfo, 'id'>) => {
    setState((prev) => ({
      ...prev,
      villages: [...prev.villages, { ...v, id: `v-${Date.now().toString(36)}` }],
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      profile: { ...INITIAL_BUYER_PROFILE, ratesUpdatedAt: new Date().toISOString() },
      rates: INITIAL_RATES,
      requests: INITIAL_REQUESTS,
      villages: INITIAL_VILLAGES,
    };
    setState(fresh);
  };

  return (
    <MandiContext.Provider
      value={{
        role,
        setRole,
        lang,
        setLang,
        profile: state.profile,
        updateProfile,
        rates: state.rates,
        updateRate,
        publishAllRates,
        addVariety,
        requests: state.requests,
        submitSellRequest,
        updateRequest,
        villages: state.villages,
        addVillage,
        getRateForMoisture,
        resetDemoData,
      }}
    >
      {children}
    </MandiContext.Provider>
  );
};

export function useMandi() {
  const ctx = useContext(MandiContext);
  if (!ctx) throw new Error('useMandi must be used inside MandiProvider');
  return ctx;
}
