import { useState } from 'react';
import { calculateEmi, validate } from './emi.js';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function Field({ id, label, value, error, onChange, onBlur, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="control">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {children}
      </div>
      {error && (
        <p className="error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EmiCalculator() {
  const [values, setValues] = useState({ amount: '500000', rate: '10', tenure: '60' });
  const [unit, setUnit] = useState('months');
  const [touched, setTouched] = useState({});

  const errors = {
    amount: validate('amount', values.amount),
    rate: validate('rate', values.rate),
    tenure: validate('tenure', values.tenure, unit),
  };
  const isValid = !errors.amount && !errors.rate && !errors.tenure;

  // Derived on each render, so the result can never be stale.
  const months = Math.round(Number(values.tenure) * (unit === 'years' ? 12 : 1));
  const result = isValid
    ? calculateEmi(Number(values.amount), Number(values.rate), months)
    : null;

  const fieldProps = (name) => ({
    id: name,
    value: values[name],
    error: touched[name] ? errors[name] : '',
    onChange: (v) => {
      setValues((prev) => ({ ...prev, [name]: v }));
      setTouched((prev) => ({ ...prev, [name]: true }));
    },
    onBlur: () => setTouched((prev) => ({ ...prev, [name]: true })),
  });

  return (
    <main className="card">
      <h1>Loan EMI Calculator</h1>
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <Field label="Loan amount (₹)" {...fieldProps('amount')} />
        <Field label="Interest rate (% per year)" {...fieldProps('rate')} />
        <Field label="Tenure" {...fieldProps('tenure')}>
          <select
            aria-label="Tenure unit"
            value={unit}
            onChange={(e) => {
              setUnit(e.target.value);
              setTouched((prev) => ({ ...prev, tenure: true }));
            }}
          >
            <option value="months">Months</option>
            <option value="years">Years</option>
          </select>
        </Field>
      </form>

      <section className="result" aria-live="polite">
        {result ? (
          <dl>
            <div className="primary">
              <dt>Monthly EMI</dt>
              <dd data-testid="emi">{money.format(result.emi)}</dd>
            </div>
            <div>
              <dt>Total interest</dt>
              <dd data-testid="interest">{money.format(result.totalInterest)}</dd>
            </div>
            <div>
              <dt>Total payment</dt>
              <dd data-testid="total">{money.format(result.totalPayment)}</dd>
            </div>
          </dl>
        ) : (
          <p>Enter valid values to see your EMI.</p>
        )}
      </section>
    </main>
  );
}
