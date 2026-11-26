// Money, date and month formatting for Hearth & Home Budget. Every figure the
// site shows passes through here, so dollars and dates always read the same.

export function money(amount) {
  return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(amount) {
  return '$' + Math.round(Number(amount)).toLocaleString('en-US');
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// '2026-11' -> 'November 2026'
export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return MONTH_NAMES[month - 1] + ' ' + year;
}

// '2026-11' -> 'Nov'
export function monthShort(key) {
  return MONTH_SHORT[Number(key.split('-')[1]) - 1];
}

// '2026-11-02' -> 'Nov 2'
export function dateLabel(iso) {
  const [, month, day] = iso.split('-').map(Number);
  return MONTH_SHORT[month - 1] + ' ' + day;
}

// '2026-11-02' -> '2026-11'
export function monthOf(iso) {
  return iso.slice(0, 7);
}

export function addMonths(key, delta) {
  const [year, month] = key.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

export function todayKey() {
  const now = new Date();
  return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
}

export function todayDay() {
  return new Date().getDate();
}

export function clampPercent(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

// Escape text the household typed, so a description can never break the page.
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
