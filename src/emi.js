export const LIMITS = {
  amount: { label: 'Loan amount', min: 1000, max: 100000000 },
  rate: { label: 'Interest rate', min: 0, max: 50 },
  tenure: { label: 'Tenure', min: 1, max: 360 }, // months
};

// Plain digits with an optional decimal part: rejects "", "-5", "1e5", "abc".
const NUMBER = /^(\d+(\.\d*)?|\.\d+)$/;

/** Returns an error message, or '' if the value is valid. */
export function validate(field, raw, unit = 'months') {
  const { label, min, max } = LIMITS[field];
  const text = String(raw).trim();
  if (text === '') return `${label} is required.`;
  if (!NUMBER.test(text)) return `${label} must be a positive number.`;

  const value = Number(text);
  const inYears = field === 'tenure' && unit === 'years';
  const months = inYears ? value * 12 : value;

  if (field === 'tenure' && !Number.isInteger(Number(months.toFixed(6)))) {
    return 'Tenure must be a whole number of months.';
  }
  if (months < min || months > max) {
    const lo = inYears ? min / 12 : min;
    const hi = inYears ? max / 12 : max;
    const range = inYears
      ? `1 month and ${hi} years`
      : `${lo.toLocaleString('en-IN')} and ${hi.toLocaleString('en-IN')}`;
    return `${label} must be between ${range}.`;
  }
  return '';
}

/**
 * Reducing-balance EMI: P * r * (1+r)^n / ((1+r)^n - 1)
 * P = principal, r = monthly rate, n = number of months.
 */
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  let emi;
  if (r === 0) {
    emi = principal / months;
  } else {
    const growth = (1 + r) ** months;
    emi = (principal * r * growth) / (growth - 1);
  }
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}
