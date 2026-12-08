import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateEmi, validate } from '../src/emi.js';

test('standard loan: 5,00,000 at 10% for 60 months', () => {
  const r = calculateEmi(500000, 10, 60);
  assert.equal(r.emi.toFixed(2), '10623.52');
  assert.equal(r.totalInterest.toFixed(2), '137411.34');
});

test('zero interest splits the principal evenly', () => {
  const r = calculateEmi(120000, 0, 12);
  assert.equal(r.emi, 10000);
  assert.equal(r.totalInterest, 0);
});

test('rejects empty, negative, text and exponent input', () => {
  for (const bad of ['', '   ', '-5000', 'abc', '1e5', '5,000']) {
    assert.notEqual(validate('amount', bad), '', `accepted "${bad}"`);
  }
});

test('boundary values', () => {
  const cases = [
    ['amount', '999', false], ['amount', '1000', true],
    ['amount', '100000000', true], ['amount', '100000001', false],
    ['rate', '0', true], ['rate', '50', true], ['rate', '50.01', false],
    ['tenure', '0', false], ['tenure', '1', true],
    ['tenure', '360', true], ['tenure', '361', false],
    ['tenure', '1.5', false],
  ];
  for (const [field, input, ok] of cases) {
    assert.equal(validate(field, input) === '', ok, `${field}=${input}`);
  }
});

test('tenure in years', () => {
  assert.equal(validate('tenure', '1.5', 'years'), '');
  assert.equal(validate('tenure', '30', 'years'), '');
  assert.notEqual(validate('tenure', '31', 'years'), '');
  assert.notEqual(validate('tenure', '1.3', 'years'), '');
});
