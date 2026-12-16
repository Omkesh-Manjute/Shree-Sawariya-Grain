import { BuyerProfile, Language, RateItem } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDateTime(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTodayHeader(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildWhatsAppRateText(
  profile: BuyerProfile,
  rates: RateItem[]
): string {
  const activePaddy = rates.filter((r) => r.category === 'paddy' && r.isBuyingActive);
  const activeRice = rates.filter((r) => r.category === 'rice' && r.isBuyingActive);

  const lines: string[] = [
    `*${profile.firmName.toUpperCase()}*`,
    `Mandi Licence: ${profile.licenceNo}`,
    `Date: ${formatTodayHeader()}`,
    `--------------------------------`,
    `*AAJ KE DHAN (PADDY) RATES (Per Quintal):*`,
    ...activePaddy.map(
      (r) => `- ${r.name}: *Rs ${r.todayRate}* (16% Nami: Rs ${r.moisture16Rate})`
    ),
  ];

  if (activeRice.length > 0) {
    lines.push('');
    lines.push(`*CHAWAL (RICE) RATES (Per Quintal):*`);
    activeRice.forEach((r) => {
      lines.push(`- ${r.name}: *Rs ${r.todayRate}*`);
    });
  }

  lines.push('--------------------------------');
  lines.push(
    `App Booking Bonus: +Rs ${profile.appBookingBonus}/Qtl | ${profile.pickupMinQuintal}+ Qtl par Gaon se Free Pickup`
  );
  lines.push(`Call / WhatsApp: ${profile.phone}`);
  lines.push(`Location: ${profile.location}`);

  return lines.join('\n');
}

export function speakDailyRates(
  rates: RateItem[],
  firmName: string,
  lang: Language,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  window.speechSynthesis.cancel();

  const activePaddy = rates
    .filter((r) => r.category === 'paddy' && r.isBuyingActive)
    .slice(0, 5);

  const text =
    lang === 'hi'
      ? `${firmName} mein aaj ke dhan ke taaza bhav. ` +
        activePaddy
          .map((r) => `${r.name}, ${r.todayRate} rupaye prati quintal.`)
          .join(' ') +
        ' Bechna ho toh seedha app se request bhejein.'
      : `Today's live paddy procurement rates at ${firmName}. ` +
        activePaddy
          .map((r) => `${r.name}, ${r.todayRate} rupees per quintal.`)
          .join(' ');

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  utterance.rate = 0.95;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
