import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractAndValidateNumbers,
  isCallableNumber,
  recategorizeEntries,
  validateMobileCandidate,
} from '../src/services/numberService.js';
import { canInitiateCall } from '../src/services/callingService.js';
import { formatDisplayNumber, normalizeIndianMobile } from '../src/utils/formatNumber.js';

test('normalizeIndianMobile handles +91, 91, 0, spaces, and hyphens accurately', () => {
  assert.equal(normalizeIndianMobile('+91 98765 43210').normalized, '9876543210');
  assert.equal(normalizeIndianMobile('+91-81234-56789').normalized, '8123456789');
  assert.equal(normalizeIndianMobile('919876543210').normalized, '9876543210');
  assert.equal(normalizeIndianMobile('9123456789').normalized, '9123456789');
  assert.equal(normalizeIndianMobile('09876543210').normalized, '9876543210');
  assert.equal(normalizeIndianMobile('(7012) 345-678').normalized, '7012345678');
});

test('validateMobileCandidate enforces /^[6-9]\\d{9}$/ and rejects letters/incomplete', () => {
  assert.equal(validateMobileCandidate('6000000001').isValid, true);
  assert.equal(validateMobileCandidate('+91 91234 56789').isValid, true);

  const startsWithFive = validateMobileCandidate('5123456789');
  assert.equal(startsWithFive.isValid, false);

  const startsWithZero10 = validateMobileCandidate('0123456789');
  assert.equal(startsWithZero10.isValid, false);

  const incomplete = validateMobileCandidate('98765 432');
  assert.equal(incomplete.isValid, false);
  assert.match(incomplete.reason, /Incomplete/i);

  const hasLetters = validateMobileCandidate('98765O4321');
  assert.equal(hasLetters.isValid, false);
  assert.match(hasLetters.reason, /letters/i);
});

test('extractAndValidateNumbers categorizes valid, invalid, duplicates and ignores unrelated noise', () => {
  const sampleOcr = `
    Date: 2026-12-02  Time: 14:30:00  Amount: 987654.32
    Order ID: 12345678901234
    1. Rahul - +91 98765 43210
    2. Priya - 918123456789
    3. Duplicate Rahul - 98765-43210
    4. Starts with 91 - 9123456789
    5. Bad OCR - 98765O4321
    6. Incomplete - 98765 123
    7. Landline/invalid start - 5123456789
  `;

  const res = extractAndValidateNumbers(sampleOcr);

  assert.deepEqual(
    res.valid.map((v) => v.number),
    ['9876543210', '8123456789', '9123456789']
  );
  assert.deepEqual(
    res.duplicates.map((d) => d.number),
    ['9876543210']
  );
  assert.equal(res.invalid.length, 3);
  assert.equal(res.stats.total, 7);
});

test('recategorizeEntries moves corrected invalid numbers to valid or duplicate', () => {
  const initial = extractAndValidateNumbers('9876543210\n98765O4321');
  assert.equal(initial.valid.length, 1);
  assert.equal(initial.invalid.length, 1);

  const edited = [
    ...initial.valid,
    { ...initial.invalid[0], number: '9876504321' },
  ];
  const updated = recategorizeEntries(edited);

  assert.equal(updated.valid.length, 2);
  assert.equal(updated.invalid.length, 0);
  assert.equal(updated.duplicates.length, 0);

  // Editing to match first number classifies as duplicate
  const editedDup = [
    ...initial.valid,
    { ...initial.invalid[0], number: '+91 98765 43210' },
  ];
  const updatedDup = recategorizeEntries(editedDup);
  assert.equal(updatedDup.valid.length, 1);
  assert.equal(updatedDup.duplicates.length, 1);
});

test('formatDisplayNumber and callable guards behave safely', () => {
  assert.equal(formatDisplayNumber('9876543210'), '+91 98765 43210');
  assert.equal(formatDisplayNumber('9876543210', false), '98765 43210');

  assert.equal(
    isCallableNumber({ number: '9876543210', status: 'valid', approved: true }),
    true
  );
  assert.equal(
    canInitiateCall({ number: '9876543210', status: 'valid', approved: false }),
    false
  );
  assert.equal(
    canInitiateCall({ number: '5123456789', status: 'invalid', approved: true }),
    false
  );
});
