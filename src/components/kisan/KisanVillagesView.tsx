import React from 'react';
import { MapPin, Phone, Truck, Users } from 'lucide-react';
import { useMandi } from '../../context/MandiContext';

interface KisanVillagesViewProps {
  onBookFromVillage: () => void;
}

export const KisanVillagesView: React.FC<KisanVillagesViewProps> = ({
  onBookFromVillage,
}) => {
  const { villages, requests, profile, lang } = useMandi();

  const totalFarmers = villages.reduce((acc, v) => acc + v.farmersCount, 0);

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      <div className="rounded-2xl bg-emerald-900 p-4 text-white shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-extrabold">
            {lang === 'hi'
              ? `${villages.length} Gaon Aur ${totalFarmers}+ Kisan Jude Hain`
              : `${villages.length} Connected Villages • ${totalFarmers}+ Farmers`}
          </h2>
          <p className="text-xs text-emerald-100 mt-0.5">
            {lang === 'hi'
              ? 'Har gaon mein Gaon Sahayak aur niyamit pickup gaadi ki suvidha uplabdh hai.'
              : 'Every village has a local coordinator and scheduled pickup route.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onBookFromVillage}
          className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-stone-950 hover:bg-amber-300 cursor-pointer shrink-0"
        >
          {lang === 'hi' ? 'Dhan Bechna Hai' : 'Book Pickup'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {villages.map((v) => {
          const villageBookedQtl = requests
            .filter(
              (r) =>
                r.village.toLowerCase() === v.name.toLowerCase() &&
                r.status !== 'rejected'
            )
            .reduce((sum, r) => sum + r.estimatedQuintals, 0);

          return (
            <article
              key={v.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-emerald-700" />
                    <h3 className="text-base font-extrabold text-stone-900">
                      {v.name}
                    </h3>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {lang === 'hi'
                      ? `Mandi se doori: ${v.distanceKm} km`
                      : `${v.distanceKm} km from Mandi`}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                  <Users className="h-3 w-3" />
                  {v.farmersCount} {lang === 'hi' ? 'Kisan' : 'Farmers'}
                </span>
              </div>

              <div className="rounded-xl bg-stone-50 p-3 text-xs space-y-1.5 border border-stone-200/70">
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">
                    {lang === 'hi' ? 'Gaon Sahayak:' : 'Village Coordinator:'}
                  </span>
                  <span className="font-bold text-stone-900">{v.sahayakName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-500 flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-emerald-700" />
                    {lang === 'hi' ? 'Agli Gaadi:' : 'Next Pickup:'}
                  </span>
                  <span className="font-bold text-emerald-800">
                    {v.nextPickupDay}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">
                    {lang === 'hi' ? 'Gaon Se Booking:' : 'Active Bookings:'}
                  </span>
                  <span className="font-bold text-stone-900">
                    {villageBookedQtl} Quintal
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={`tel:${v.sahayakPhone.replace(/\s+/g, '')}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-800 hover:bg-stone-50"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  <span>
                    {lang === 'hi' ? 'Sahayak Call' : 'Call Coordinator'}
                  </span>
                </a>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{lang === 'hi' ? 'Direct Vyapari' : 'Call Buyer'}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
