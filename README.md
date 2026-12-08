# Loan EMI Calculator

A React component that shows monthly EMI, total interest and total payment. Results update as you type.

## Run

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev    # start the app
npm test       # unit tests
npm run build  # production build
```

## Formula

Reducing-balance method: `EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`,
where `P` is the loan amount, `r` the annual rate / 12 / 100 and `n` the tenure in months.
At 0% interest, `EMI = P / n`.

## Validation

| Field | Allowed |
|---|---|
| Loan amount | ₹1,000 to ₹10,00,00,000 |
| Interest rate | 0% to 50% per year |
| Tenure | 1 to 360 months (or the same in years), whole months only |

Empty, negative, non-numeric, exponent (`1e5`) and comma-formatted input is rejected.
No result is shown while any field is invalid.

## Structure

- `src/emi.js`: validation and calculation, no React
- `src/EmiCalculator.jsx`: UI component
- `test/emi.test.js`: calculation and boundary-value tests

## Assumptions

Fixed rate for the whole tenure; no processing fees or prepayments.
Displayed values are rounded to paise, so a lender's schedule may differ slightly.
