/// <reference types="node" />
// Run with `npm test` (Node's own test runner; Node strips the types).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fmtCompact, fmtDate, fmtDateRange, fmtDateTime, fmtInr, fmtNum, fmtPct, localISODate, toDate } from './format.ts';

test('dates are day month year, local', () => {
  assert.equal(fmtDate('2026-12-11'), '11 Dec 2026');
  assert.equal(localISODate(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
  assert.equal(toDate('2026-12-11').getDate(), 11);
});

test('date ranges', () => {
  assert.equal(fmtDateRange('2027-02-01', '2027-02-15'), '1–15 Feb 2027');
  assert.equal(fmtDateRange('2027-01-28', '2027-02-03'), '28 Jan – 3 Feb 2027');
  assert.equal(fmtDateRange('2026-12-30', '2027-01-02'), '30 Dec 2026 – 2 Jan 2027');
  assert.equal(fmtDateRange('2027-02-01'), '1 Feb 2027');
});

test('date and time', () => {
  assert.equal(fmtDateTime(new Date(2026, 11, 11, 18, 30)), 'Fri 11 Dec, 6:30 pm');
  assert.equal(fmtDateTime(new Date(2026, 11, 11, 0, 5)), 'Fri 11 Dec, 12:05 am');
});

test('numbers use Indian grouping', () => {
  assert.equal(fmtNum(0), '0');
  assert.equal(fmtNum(999), '999');
  assert.equal(fmtNum(1000), '1,000');
  assert.equal(fmtNum(1234567), '12,34,567');
  assert.equal(fmtNum(-12345.6), '-12,346');
  assert.equal(fmtNum(NaN), '0');
  assert.equal(fmtInr(1234.5), '₹1,235');
});

test('short counts round sensibly', () => {
  assert.equal(fmtCompact(950), '950');
  assert.equal(fmtCompact(12000), '12K');
  assert.equal(fmtCompact(12500), '12.5K');
  assert.equal(fmtCompact(120000), '1.2 lakh');
  assert.equal(fmtCompact(25_000_000), '2.5 crore');
  assert.equal(fmtPct(0.923), '92%');
});
