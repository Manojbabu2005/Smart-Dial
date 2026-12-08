/**
 * Phone number normalization and formatting utilities for Indian mobile numbers.
 */

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Strips whitespace, hyphens, dots, and parentheses without altering letters
 * so that alphabetic OCR errors remain detectable.
 */
export function stripFormattingChars(rawValue) {
  return String(rawValue ?? '')
    .trim()
    .replace(/[\s\-().]+/g, '');
}

/**
 * Normalizes an Indian mobile candidate carefully handling optional +91, 0091, 91, and 0 prefixes.
 * Returns metadata describing whether letters were present and the normalized digits string.
 */
export function normalizeIndianMobile(rawValue) {
  const original = String(rawValue ?? '').trim();
  const compact = stripFormattingChars(original);

  if (!compact) {
    return {
      original,
      normalized: '',
      hasLetters: false,
      hasInvalidChars: false,
      prefixStripped: '',
    };
  }

  // Reject any letters immediately rather than stripping them
  const hasLetters = /[a-zA-Z]/.test(compact);
  // Allow optional leading + followed by digits only
  const strippedPlus = compact.startsWith('+') ? compact.slice(1) : compact;
  const hasInvalidChars = hasLetters || /[^0-9]/.test(strippedPlus);

  if (hasInvalidChars) {
    return {
      original,
      normalized: compact,
      hasLetters,
      hasInvalidChars: true,
      prefixStripped: '',
    };
  }

  let digits = strippedPlus;
  let prefixStripped = '';

  if (compact.startsWith('+91')) {
    digits = strippedPlus.slice(2);
    prefixStripped = '+91';
  } else if (digits.startsWith('0091') && digits.length >= 12) {
    digits = digits.slice(4);
    prefixStripped = '0091';
  } else if (digits.startsWith('91') && digits.length === 12) {
    // Only strip bare 91 when total length is 12 (91 + 10-digit number)
    // so 10-digit numbers starting with 91 (e.g. 9123456789) are preserved intact.
    digits = digits.slice(2);
    prefixStripped = '91';
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
    prefixStripped = '0';
  }

  return {
    original,
    normalized: digits,
    hasLetters: false,
    hasInvalidChars: false,
    prefixStripped,
  };
}

/**
 * Formats a normalized 10-digit Indian mobile number for readability (e.g., +91 98765 43210).
 */
export function formatDisplayNumber(number, includeCountryCode = true) {
  const { normalized } = normalizeIndianMobile(number);
  if (!INDIAN_MOBILE_REGEX.test(normalized)) {
    return String(number ?? '');
  }
  const grouped = `${normalized.slice(0, 5)} ${normalized.slice(5)}`;
  return includeCountryCode ? `+91 ${grouped}` : grouped;
}
