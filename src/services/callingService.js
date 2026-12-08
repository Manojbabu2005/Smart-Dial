import { normalizeIndianMobile } from '../utils/formatNumber.js';
import { isCallableNumber } from './numberService.js';

export const CALL_OUTCOMES = [
  'Interested',
  'Not Interested',
  'No Answer',
  'Busy',
  'Call Back Later',
  'Wrong Number',
];

/**
 * Normalizes shape differences between ScanContacts items (`status: 'valid'`)
 * and IndexedDB contact records (`validationStatus: 'valid'`).
 */
export function canInitiateCall(contact) {
  if (!contact) return false;
  const normalizedShape = {
    ...contact,
    status: contact.status || contact.validationStatus,
  };
  return isCallableNumber(normalizedShape);
}

/**
 * Builds a safe tel: URI for a validated 10-digit Indian mobile number.
 */
export function buildTelUri(contact) {
  if (!canInitiateCall(contact)) {
    throw new Error('Cannot dial: contact must be valid and approved.');
  }
  const { normalized } = normalizeIndianMobile(contact.number);
  return `tel:${normalized}`;
}

/**
 * Initiates a call via the device's native SIM dialer using window.location.href = "tel:number".
 * Returns { launched: boolean, uri: string, error?: string }.
 */
export function openDialer(contact, navigateFn) {
  const uri = buildTelUri(contact);

  try {
    if (typeof navigateFn === 'function') {
      navigateFn(uri);
    } else if (typeof window !== 'undefined') {
      window.location.href = uri;
    } else {
      throw new Error('Browser window is unavailable to open tel: dialer.');
    }
    return { launched: true, uri };
  } catch (err) {
    return {
      launched: false,
      uri,
      error: err?.message || 'Unable to open the device dialer.',
    };
  }
}
