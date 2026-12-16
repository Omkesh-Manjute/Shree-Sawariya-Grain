import React, { useState } from 'react';
import { Check, Copy, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { useMandi } from '../context/MandiContext';
import {
  buildWhatsAppRateText,
  formatINR,
  formatTodayHeader,
} from '../utils/format';

interface RatePosterModalProps {
  open: boolean;
  onClose: () => void;
}

export const RatePosterModal: React.FC<RatePosterModalProps> = ({
  open,
  onClose,
}) => {
  const { profile, rates, lang } = useMandi();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const activePaddy = rates.filter((r) => r.category === 'paddy' && r.isBuyingActive);
  const activeRice = rates.filter((r) => r.category === 'rice' && r.isBuyingActive);
  const shareText = buildWhatsAppRateText(profile, rates);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/60 p-0 sm:p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          <div>
            <h3 className="text-sm font-bold text-stone-900">
              {lang === 'hi'
                ? 'WhatsApp Daily Rate Card'
                : 'Daily WhatsApp Rate Card'}
            </h3>
            <p className="text-xs text-stone-500">
              {lang === 'hi'
                ? 'Gaon ke WhatsApp groups mein seedha share karein'
                : 'Share directly to village WhatsApp groups'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {/* Visual Poster Preview */}
          <div className="rounded-xl border-2 border-emerald-800 bg-gradient-to-b from-emerald-900 to-emerald-950 text-white p-4 shadow-md">
            <div className="flex items-start justify-between gap-2 border-b border-emerald-700/70 pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {formatTodayHeader()} • LIVE PROCUREMENT RATE
                </p>
                <h4 className="mt-0.5 text-base font-extrabold">{profile.firmName}</h4>
                <p className="text-[11px] text-emerald-200">{profile.location}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded bg-emerald-800 px-2 py-1 text-[10px] font-semibold text-emerald-100 border border-emerald-600/60 shrink-0">
                <ShieldCheck className="h-3 w-3 text-amber-300" />
                {profile.licenceNo}
              </span>
            </div>

            <div className="mt-3 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                Dhan (Paddy) — Prati Quintal
              </p>
              <div className="rounded-lg bg-white/10 divide-y divide-white/10">
                {activePaddy.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between px-3 py-1.5 text-xs"
                  >
                    <span className="font-medium text-white">{r.name}</span>
                    <span className="font-bold text-amber-300">
                      {formatINR(r.todayRate)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {activeRice.length > 0 && (
              <div className="mt-3 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                  Chawal (Rice) — Prati Quintal
                </p>
                <div className="rounded-lg bg-white/10 divide-y divide-white/10">
                  {activeRice.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-white">{r.name}</span>
                      <span className="font-bold text-amber-300">
                        {formatINR(r.todayRate)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-3 rounded-lg bg-amber-400 px-3 py-2 text-stone-950 text-xs font-bold flex items-center justify-between">
              <span>
                App Booking Bonus: +{formatINR(profile.appBookingBonus)}/Qtl
              </span>
              <span>{profile.phone}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-200 bg-stone-50 p-3 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-100 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>{lang === 'hi' ? 'Copy Ho Gaya' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>{lang === 'hi' ? 'Rate Copy Karein' : 'Copy Text'}</span>
              </>
            )}
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
          >
            <ExternalLink className="h-4 w-4" />
            <span>{lang === 'hi' ? 'WhatsApp Share' : 'Share WhatsApp'}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
