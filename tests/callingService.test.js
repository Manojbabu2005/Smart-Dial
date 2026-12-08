import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTelUri,
  CALL_OUTCOMES,
  canInitiateCall,
  openDialer,
} from '../src/services/callingService.js';

test('CALL_OUTCOMES includes all required telecalling outcomes', () => {
  assert.deepEqual(CALL_OUTCOMES, [
    'Interested',
    'Not Interested',
    'No Answer',
    'Busy',
    'Call Back Later',
    'Wrong Number',
  ]);
});

test('canInitiateCall and buildTelUri strictly reject invalid or unapproved contacts', () => {
  assert.equal(
    canInitiateCall({ number: '9876543210', validationStatus: 'valid', approved: true }),
    true
  );
  assert.equal(
    canInitiateCall({ number: '9876543210', validationStatus: 'valid', approved: false }),
    false
  );
  assert.equal(
    canInitiateCall({ number: '5123456789', validationStatus: 'invalid', approved: true }),
    false
  );

  assert.equal(
    buildTelUri({ number: '+91 98765 43210', validationStatus: 'valid', approved: true }),
    'tel:9876543210'
  );
  assert.throws(
    () => buildTelUri({ number: '9876543210', validationStatus: 'valid', approved: false }),
    /valid and approved/i
  );
});

test('openDialer launches tel: URI and handles launch errors without throwing', () => {
  let launchedUri = '';
  const contact = { number: '9876543210', validationStatus: 'valid', approved: true };

  const ok = openDialer(contact, (uri) => {
    launchedUri = uri;
  });
  assert.equal(ok.launched, true);
  assert.equal(launchedUri, 'tel:9876543210');

  const failed = openDialer(contact, () => {
    throw new Error('Dialer blocked');
  });
  assert.equal(failed.launched, false);
  assert.match(failed.error, /Dialer blocked/);
});
