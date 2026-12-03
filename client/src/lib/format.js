// Number formatting in Indian style: ₹1,25,000

export function rupees(amount) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}₹${Math.abs(Math.round(amount)).toLocaleString('en-IN')}`;
}

// Always shows a sign: +₹500 / -₹500 / ₹0
export function signedRupees(amount) {
  const rounded = Math.round(amount);
  if (rounded === 0) return '₹0';
  return `${rounded > 0 ? '+' : '-'}₹${Math.abs(rounded).toLocaleString('en-IN')}`;
}

export function price(amount) {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function signedPercent(value) {
  if (value === 0) return '0%';
  return `${value > 0 ? '+' : ''}${value}%`;
}

export function timeAgo(iso) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  const days = Math.floor(seconds / 86400);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

export const toneOf = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : 'flat');

// Big numbers in words, the Indian way: 45000 -> "45 thousand", 150000 -> "1.5 lakh", 20000000 -> "2 crore".
export function amountInWords(amount) {
  const n = Math.round(Number(amount) || 0);
  const trim = (x) => String(Math.round(x * 100) / 100);
  if (n >= 10000000) return `${trim(n / 10000000)} crore`;
  if (n >= 100000) return `${trim(n / 100000)} lakh`;
  if (n >= 1000) return `${trim(n / 1000)} thousand`;
  return '';
}

// "150000" -> "1,50,000" (only digits are kept)
export function groupDigits(text) {
  const digits = String(text ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return digits ? Number(digits).toLocaleString('en-IN') : '';
}
