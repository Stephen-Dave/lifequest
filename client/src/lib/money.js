// The one place that turns cents into text and text into cents. Everything else, on both sides
// of the API, works in whole cents. Neither function ever makes a decimal number.

/** 125050 becomes "KSh 1,250.50". Cents are left out when there are none. */
export function formatKsh(cents) {
  const size = Math.abs(cents);
  const rest = size % 100;
  const shillings = String((size - rest) / 100).replace(/\B(?=(\d{3})+$)/g, ',');
  const decimals = rest === 0 ? '' : `.${String(rest).padStart(2, '0')}`;
  return `${cents < 0 ? '−' : ''}KSh ${shillings}${decimals}`;
}

/** "1,250.5" becomes 125050. Returns null for anything that is not an amount. */
export function readKsh(text) {
  const match = /^([-−]?)(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/.exec(
    text.trim().replace(/^(ksh|kes)\.?\s*/i, ''),
  );
  if (!match) return null;
  const [, minus, shillings, decimals = ''] = match;
  const cents = Number(shillings.replaceAll(',', '') + decimals.padEnd(2, '0'));
  return minus && cents !== 0 ? -cents : cents;
}

/** 125050 becomes "1250.50", to fill an input. */
export const toInput = (cents) =>
  cents === null || cents === undefined ? '' : formatKsh(cents).replace(/KSh |,/g, '');
