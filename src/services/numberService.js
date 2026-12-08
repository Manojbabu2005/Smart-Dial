import {
  INDIAN_MOBILE_REGEX,
  normalizeIndianMobile,
} from '../utils/formatNumber.js';

export { INDIAN_MOBILE_REGEX };

const DATE_PATTERN = /\b(?:\d{1,4}[/-]\d{1,2}[/-]\d{1,4})\b/g;
const TIME_PATTERN = /\b\d{1,2}:\d{2}(?::\d{2})?\b/g;
const DECIMAL_PATTERN = /\b\d+\.\d+\b/g;
const LIST_PREFIX_PATTERN = /^\s*\d{1,3}\s*[).:\-]\s+/;
// Matches phone-like spans on a single line (no newline crossings)
const CANDIDATE_SPAN_PATTERN =
  /(?<![A-Za-z0-9])(?:\+[ \t]*|\([ \t]*)?\d(?:(?:[ \t]*[-()][ \t]*|\.(?=\d)|[ \t]{1,2})?[0-9A-Za-z]){5,16}(?![A-Za-z0-9])/g;

/**
 * Validates a single candidate string as an Indian mobile number.
 * Returns structured status and clear rejection reason when invalid.
 */
export function validateMobileCandidate(rawValue) {
  const { original, normalized, hasLetters, hasInvalidChars } =
    normalizeIndianMobile(rawValue);

  if (!original) {
    return {
      original,
      normalized: '',
      isValid: false,
      reason: 'Empty value',
    };
  }

  if (hasLetters) {
    return {
      original,
      normalized,
      isValid: false,
      reason: 'Contains letters (possible OCR mistake)',
    };
  }

  if (hasInvalidChars) {
    return {
      original,
      normalized,
      isValid: false,
      reason: 'Contains unsupported symbols',
    };
  }

  if (normalized.length < 10) {
    return {
      original,
      normalized,
      isValid: false,
      reason: `Incomplete number (${normalized.length} digits; need 10)`,
    };
  }

  if (normalized.length > 10) {
    return {
      original,
      normalized,
      isValid: false,
      reason: `Too many digits (${normalized.length}; expected 10)`,
    };
  }

  if (!INDIAN_MOBILE_REGEX.test(normalized)) {
    return {
      original,
      normalized,
      isValid: false,
      reason: 'Indian mobile numbers must start with 6, 7, 8, or 9',
    };
  }

  return {
    original,
    normalized,
    isValid: true,
    reason: '',
  };
}

/**
 * Strips obvious non-phone tokens (dates, timestamps, decimal amounts,
 * and leading list-item serial numbers like "1. " or "2) ") line by line.
 */
function sanitizeTextBeforeExtraction(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(LIST_PREFIX_PATTERN, '')
        .replace(DATE_PATTERN, ' ')
        .replace(TIME_PATTERN, ' ')
        .replace(DECIMAL_PATTERN, ' ')
    )
    .join('\n');
}

/**
 * Determines whether an alphanumeric span looks like a phone candidate
 * rather than a pure word or unrelated short number.
 */
function isPlausiblePhoneSpan(span) {
  const trimmed = span.trim();
  const digitCount = (trimmed.match(/\d/g) || []).length;
  const letterCount = (trimmed.match(/[a-zA-Z]/g) || []).length;

  // Must be predominantly digits (allows 1-3 OCR letter typos like O/l/S inside a number)
  if (digitCount < 7 || letterCount > 3) return false;

  // Reject pure words or codes with leading multi-letter prefixes (e.g., INV1234567)
  if (/^[a-zA-Z]{2,}/.test(trimmed)) return false;

  // Reject very long numeric IDs (e.g., 14+ digit account/barcodes without +91)
  if (!trimmed.startsWith('+') && digitCount > 12) return false;

  return true;
}

/**
 * Extracts phone number candidates from raw or manually edited OCR text
 * and categorizes them into valid, invalid, and duplicate lists.
 *
 * @param {string} rawText
 * @param {string[]} [existingNumbers] - Optional already-saved normalized 10-digit numbers
 * @returns {{
 *   valid: Array<object>,
 *   invalid: Array<object>,
 *   duplicates: Array<object>,
 *   stats: { total: number, valid: number, invalid: number, duplicates: number }
 * }}
 */
export function extractAndValidateNumbers(rawText, existingNumbers = []) {
  const cleanedText = sanitizeTextBeforeExtraction(rawText);
  const matches = cleanedText.match(CANDIDATE_SPAN_PATTERN) || [];

  const seenValid = new Set(
    existingNumbers.map((num) => normalizeIndianMobile(num).normalized).filter(Boolean)
  );
  const valid = [];
  const invalid = [];
  const duplicates = [];

  matches.forEach((rawSpan, idx) => {
    const candidate = rawSpan.trim();
    if (!isPlausiblePhoneSpan(candidate)) return;

    const result = validateMobileCandidate(candidate);
    const id = `scan-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (!result.isValid) {
      invalid.push({
        id,
        original: candidate,
        number: result.normalized || candidate,
        status: 'invalid',
        reason: result.reason,
        approved: false,
      });
      return;
    }

    if (seenValid.has(result.normalized)) {
      duplicates.push({
        id,
        original: candidate,
        number: result.normalized,
        status: 'duplicate',
        reason: 'Duplicate mobile number',
        approved: false,
      });
      return;
    }

    seenValid.add(result.normalized);
    valid.push({
      id,
      original: candidate,
      number: result.normalized,
      status: 'valid',
      reason: '',
      approved: true,
    });
  });

  return {
    valid,
    invalid,
    duplicates,
    stats: {
      total: valid.length + invalid.length + duplicates.length,
      valid: valid.length,
      invalid: invalid.length,
      duplicates: duplicates.length,
    },
  };
}

/**
 * Re-evaluates all entries across categories (for example after editing or deleting)
 * so valid, invalid, and duplicate buckets stay strictly consistent.
 */
export function recategorizeEntries(entries, existingNumbers = []) {
  const seenValid = new Set(
    existingNumbers.map((num) => normalizeIndianMobile(num).normalized).filter(Boolean)
  );

  const valid = [];
  const invalid = [];
  const duplicates = [];

  for (const entry of entries) {
    const candidate = entry.number ?? entry.original ?? '';
    const check = validateMobileCandidate(candidate);

    if (!check.isValid) {
      invalid.push({
        ...entry,
        number: check.normalized || candidate,
        status: 'invalid',
        reason: check.reason,
        approved: false,
      });
      continue;
    }

    if (seenValid.has(check.normalized)) {
      duplicates.push({
        ...entry,
        number: check.normalized,
        status: 'duplicate',
        reason: 'Duplicate mobile number',
        approved: false,
      });
      continue;
    }

    seenValid.add(check.normalized);
    valid.push({
      ...entry,
      number: check.normalized,
      status: 'valid',
      reason: '',
      approved: entry.approved !== undefined ? Boolean(entry.approved) : true,
    });
  }

  return {
    valid,
    invalid,
    duplicates,
    stats: {
      total: valid.length + invalid.length + duplicates.length,
      valid: valid.length,
      invalid: invalid.length,
      duplicates: duplicates.length,
    },
  };
}

/**
 * Guards against initiating a call to any invalid, duplicate, or unapproved contact.
 */
export function isCallableNumber(contact) {
  if (!contact || !contact.approved || contact.status !== 'valid') {
    return false;
  }
  const { isValid } = validateMobileCandidate(contact.number);
  return isValid;
}
