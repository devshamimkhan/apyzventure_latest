/**
 * Allowed input while typing Expected Profit %: optional digits, optional one '.', max 2 fraction digits.
 */
export function sanitizeProfitPercentInput(raw) {
  if (raw == null || raw === '') return '';
  const input = String(raw).replace(/\s/g, '');
  let s = '';
  let hasDot = false;
  let decimals = 0;
  for (const ch of input) {
    if (ch >= '0' && ch <= '9') {
      if (hasDot) {
        if (decimals < 2) {
          s += ch;
          decimals++;
        }
      } else {
        s += ch;
      }
    } else if (ch === '.' && !hasDot) {
      s += ch;
      hasDot = true;
    }
  }
  return s;
}

/** Normalize "12." → "12" before validation */
export function normalizeProfitPercentString(raw) {
  let t = String(raw ?? '').trim();
  if (t === '') return '';
  if (/^\d+\.$/.test(t)) t = t.slice(0, -1);
  return t;
}

const PROFIT_DECIMAL_RE = /^\d+(\.\d{1,2})?$/;

/**
 * Murabaha expected profit: finite, &gt; 0, at most two digits after the decimal point.
 */
export function validateExpectedProfitPercent(str) {
  const normalized = normalizeProfitPercentString(str);
  if (!normalized || !PROFIT_DECIMAL_RE.test(normalized)) {
    return {
      ok: false,
      error: 'Expected Profit % must be a positive number with at most 2 decimal places.',
    };
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, error: 'Expected Profit % is required for Murabaha projects' };
  }
  return { ok: true, value };
}

/** Stable display string from stored number (avoid float noise like 28.950000001). */
export function formatProfitPercentForInput(n) {
  if (n == null || n === '') return '';
  const x = Number(n);
  if (!Number.isFinite(x)) return '';
  return String(parseFloat(x.toFixed(2)));
}
