import { normalizeIndianMobile } from '../utils/formatNumber.js';
import { validateMobileCandidate } from './numberService.js';

const DB_NAME = 'smartdial_db';
const DB_VERSION = 1;

export const STORES = {
  SCANS: 'scans',
  CONTACTS: 'contacts',
  CALL_HISTORY: 'callHistory',
  APP_STATE: 'appState',
};

let dbPromise = null;

/**
 * Opens (and initializes/upgrades) the SmartDial IndexedDB database.
 */
export function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not supported in this browser.'));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORES.SCANS)) {
        db.createObjectStore(STORES.SCANS, { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains(STORES.CONTACTS)) {
        const contactStore = db.createObjectStore(STORES.CONTACTS, { keyPath: 'id' });
        contactStore.createIndex('order', 'order', { unique: false });
        contactStore.createIndex('number', 'number', { unique: false });
        contactStore.createIndex('validationStatus', 'validationStatus', { unique: false });
        contactStore.createIndex('callingStatus', 'callingStatus', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.CALL_HISTORY)) {
        const historyStore = db.createObjectStore(STORES.CALL_HISTORY, { keyPath: 'id' });
        historyStore.createIndex('contactId', 'contactId', { unique: false });
        historyStore.createIndex('calledAt', 'calledAt', { unique: false });
        historyStore.createIndex('outcome', 'outcome', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.APP_STATE)) {
        db.createObjectStore(STORES.APP_STATE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open IndexedDB.'));
    };
  });

  return dbPromise;
}

function runTransaction(storeNames, mode, work) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeNames, mode);
        let result;

        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed.'));
        tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted.'));

        Promise.resolve(work(tx))
          .then((res) => {
            result = res;
          })
          .catch((err) => {
            try {
              tx.abort();
            } catch {
              // Ignore abort if already finished
            }
            reject(err);
          });
      })
  );
}

function reqToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function createId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Returns all persisted contacts ordered by their queue position.
 */
export async function getAllContacts() {
  return runTransaction([STORES.CONTACTS], 'readonly', async (tx) => {
    const store = tx.objectStore(STORES.CONTACTS);
    const items = await reqToPromise(store.getAll());
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  });
}

/**
 * Saves a batch of scanned/validated contacts into IndexedDB.
 * Existing valid 10-digit numbers already in the database are skipped as duplicates
 * so the saved queue remains clean.
 */
export async function saveScannedBatch({
  valid = [],
  invalid = [],
  includeInvalid = true,
  rawText = '',
}) {
  const now = new Date().toISOString();
  const scanId = createId('scan');

  return runTransaction([STORES.SCANS, STORES.CONTACTS], 'readwrite', async (tx) => {
    const scanStore = tx.objectStore(STORES.SCANS);
    const contactStore = tx.objectStore(STORES.CONTACTS);

    const existing = await reqToPromise(contactStore.getAll());
    const existingValidNumbers = new Set(
      existing
        .filter((c) => c.validationStatus === 'valid')
        .map((c) => normalizeIndianMobile(c.number).normalized)
    );

    let maxOrder = existing.reduce((max, c) => Math.max(max, c.order ?? 0), 0);
    let savedValid = 0;
    let savedInvalid = 0;
    let skippedExisting = 0;

    for (const item of valid) {
      const check = validateMobileCandidate(item.number);
      if (!check.isValid) continue;

      if (existingValidNumbers.has(check.normalized)) {
        skippedExisting += 1;
        continue;
      }

      existingValidNumbers.add(check.normalized);
      maxOrder += 1;
      savedValid += 1;

      contactStore.put({
        id: createId('contact'),
        scanId,
        order: maxOrder,
        number: check.normalized,
        original: item.original || check.normalized,
        validationStatus: 'valid',
        validationReason: '',
        approved: item.approved !== undefined ? Boolean(item.approved) : true,
        callingStatus: 'pending',
        outcome: '',
        notes: '',
        createdAt: now,
        updatedAt: now,
        lastCalledAt: null,
      });
    }

    if (includeInvalid) {
      for (const item of invalid) {
        maxOrder += 1;
        savedInvalid += 1;

        contactStore.put({
          id: createId('contact'),
          scanId,
          order: maxOrder,
          number: item.number || item.original || '',
          original: item.original || item.number || '',
          validationStatus: 'invalid',
          validationReason: item.reason || 'Invalid mobile number',
          approved: false,
          callingStatus: 'pending',
          outcome: '',
          notes: '',
          createdAt: now,
          updatedAt: now,
          lastCalledAt: null,
        });
      }
    }

    scanStore.put({
      id: scanId,
      createdAt: now,
      rawText,
      savedValid,
      savedInvalid,
      skippedExisting,
    });

    return {
      scanId,
      savedValid,
      savedInvalid,
      skippedExisting,
      totalSaved: savedValid + savedInvalid,
    };
  });
}

/**
 * Adds a single manually entered contact into IndexedDB.
 */
export async function addManualContact(rawValue) {
  const now = new Date().toISOString();
  const check = validateMobileCandidate(rawValue);

  return runTransaction([STORES.CONTACTS], 'readwrite', async (tx) => {
    const store = tx.objectStore(STORES.CONTACTS);
    const existing = await reqToPromise(store.getAll());

    if (check.isValid) {
      const duplicate = existing.find(
        (c) =>
          c.validationStatus === 'valid' &&
          normalizeIndianMobile(c.number).normalized === check.normalized
      );
      if (duplicate) {
        return { added: false, duplicate: true, contact: duplicate };
      }
    }

    const maxOrder = existing.reduce((max, c) => Math.max(max, c.order ?? 0), 0);
    const contact = {
      id: createId('contact'),
      scanId: null,
      order: maxOrder + 1,
      number: check.isValid ? check.normalized : String(rawValue ?? '').trim(),
      original: String(rawValue ?? '').trim(),
      validationStatus: check.isValid ? 'valid' : 'invalid',
      validationReason: check.isValid ? '' : check.reason,
      approved: check.isValid,
      callingStatus: 'pending',
      outcome: '',
      notes: '',
      createdAt: now,
      updatedAt: now,
      lastCalledAt: null,
    };

    store.put(contact);
    return { added: true, duplicate: false, contact };
  });
}

/**
 * Updates a contact by ID. If `number` changes, re-validates automatically.
 */
export async function updateContact(id, patch) {
  const now = new Date().toISOString();

  return runTransaction([STORES.CONTACTS], 'readwrite', async (tx) => {
    const store = tx.objectStore(STORES.CONTACTS);
    const current = await reqToPromise(store.get(id));
    if (!current) {
      throw new Error('Contact not found.');
    }

    let next = {
      ...current,
      ...patch,
      updatedAt: now,
    };

    if (Object.prototype.hasOwnProperty.call(patch, 'number')) {
      const check = validateMobileCandidate(patch.number);
      next = {
        ...next,
        number: check.isValid ? check.normalized : String(patch.number ?? '').trim(),
        validationStatus: check.isValid ? 'valid' : 'invalid',
        validationReason: check.isValid ? '' : check.reason,
        approved: check.isValid
          ? patch.approved !== undefined
            ? Boolean(patch.approved)
            : true
          : false,
      };
    } else if (next.validationStatus !== 'valid') {
      next.approved = false;
    }

    store.put(next);
    return next;
  });
}

/**
 * Deletes one or more contacts by ID.
 */
export async function deleteContacts(ids) {
  const idList = Array.isArray(ids) ? ids : [ids];
  if (idList.length === 0) return 0;

  return runTransaction([STORES.CONTACTS], 'readwrite', async (tx) => {
    const store = tx.objectStore(STORES.CONTACTS);
    for (const id of idList) {
      store.delete(id);
    }
    return idList.length;
  });
}

/**
 * Removes duplicate normalized numbers from saved contacts, preserving the earliest
 * entry in queue order.
 */
export async function removeDuplicateContacts() {
  return runTransaction([STORES.CONTACTS], 'readwrite', async (tx) => {
    const store = tx.objectStore(STORES.CONTACTS);
    const all = (await reqToPromise(store.getAll())).sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0)
    );

    const seen = new Set();
    let removedCount = 0;

    for (const contact of all) {
      const { normalized } = normalizeIndianMobile(contact.number);
      const key = normalized || String(contact.number || '').trim();
      if (!key) continue;

      if (seen.has(key)) {
        store.delete(contact.id);
        removedCount += 1;
      } else {
        seen.add(key);
      }
    }

    return removedCount;
  });
}

/**
 * Persists a new ordering of contacts by ID array.
 */
export async function reorderContacts(orderedIds) {
  const now = new Date().toISOString();

  return runTransaction([STORES.CONTACTS], 'readwrite', async (tx) => {
    const store = tx.objectStore(STORES.CONTACTS);
    const all = await reqToPromise(store.getAll());
    const byId = new Map(all.map((c) => [c.id, c]));

    let order = 1;
    const updatedIds = new Set();

    for (const id of orderedIds) {
      const item = byId.get(id);
      if (item) {
        store.put({ ...item, order: order++, updatedAt: now });
        updatedIds.add(id);
      }
    }

    // Preserve any contacts not in orderedIds at the end
    const remaining = all
      .filter((c) => !updatedIds.has(c.id))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    for (const item of remaining) {
      store.put({ ...item, order: order++, updatedAt: now });
    }
  });
}

/**
 * Reads or writes a named entry in the appState store (used for calling session progress).
 */
export async function getAppState(key, fallback = null) {
  return runTransaction([STORES.APP_STATE], 'readonly', async (tx) => {
    const store = tx.objectStore(STORES.APP_STATE);
    const row = await reqToPromise(store.get(key));
    return row ? row.value : fallback;
  });
}

export async function setAppState(key, value) {
  return runTransaction([STORES.APP_STATE], 'readwrite', async (tx) => {
    const store = tx.objectStore(STORES.APP_STATE);
    store.put({ key, value, updatedAt: new Date().toISOString() });
  });
}

const CALLING_SESSION_KEY = 'callingSession';

export async function getCallingSession() {
  return getAppState(CALLING_SESSION_KEY, {
    status: 'idle',
    currentContactId: null,
    dialAttemptedForId: null,
    startedAt: null,
    updatedAt: null,
  });
}

export async function saveCallingSession(session) {
  return setAppState(CALLING_SESSION_KEY, {
    ...session,
    updatedAt: new Date().toISOString(),
  });
}

export async function clearCallingSession() {
  return saveCallingSession({
    status: 'idle',
    currentContactId: null,
    dialAttemptedForId: null,
    startedAt: null,
  });
}

/**
 * Updates a contact's calling status, outcome, and notes, and appends an entry
 * to the callHistory store for reporting and CSV export.
 */
export async function recordCallUpdate({
  contactId,
  callingStatus,
  outcome = '',
  notes = '',
}) {
  const now = new Date().toISOString();

  return runTransaction([STORES.CONTACTS, STORES.CALL_HISTORY], 'readwrite', async (tx) => {
    const contactStore = tx.objectStore(STORES.CONTACTS);
    const historyStore = tx.objectStore(STORES.CALL_HISTORY);

    const contact = await reqToPromise(contactStore.get(contactId));
    if (!contact) {
      throw new Error('Contact not found.');
    }

    const updatedContact = {
      ...contact,
      callingStatus,
      outcome: outcome || contact.outcome || '',
      notes: notes !== undefined ? notes : contact.notes || '',
      lastCalledAt: callingStatus === 'completed' ? now : contact.lastCalledAt,
      updatedAt: now,
    };

    contactStore.put(updatedContact);

    const historyRecord = {
      id: createId('call'),
      contactId: contact.id,
      number: contact.number,
      callingStatus,
      outcome: outcome || '',
      notes: notes || '',
      updatedAt: now,
    };

    historyStore.put(historyRecord);

    return { contact: updatedContact, historyRecord };
  });
}

/**
 * Returns all logged call history records sorted newest-first.
 */
export async function getCallHistory() {
  return runTransaction([STORES.CALL_HISTORY], 'readonly', async (tx) => {
    const store = tx.objectStore(STORES.CALL_HISTORY);
    const items = await reqToPromise(store.getAll());
    return items.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  });
}

/**
 * Computes real-time summary metrics from IndexedDB contacts for the Dashboard.
 */
export async function getDashboardSummary() {
  try {
    const contacts = await getAllContacts();
    let validNumbers = 0;
    let invalidNumbers = 0;
    let completedCalls = 0;
    let pendingCalls = 0;
    let skippedCalls = 0;

    for (const c of contacts) {
      if (c.validationStatus === 'valid') {
        validNumbers += 1;
        if (c.callingStatus === 'completed') {
          completedCalls += 1;
        } else if (c.callingStatus === 'skipped') {
          skippedCalls += 1;
        } else if (c.approved) {
          pendingCalls += 1;
        }
      } else {
        invalidNumbers += 1;
      }
    }

    return {
      totalScanned: contacts.length,
      validNumbers,
      invalidNumbers,
      completedCalls,
      pendingCalls,
      skippedCalls,
    };
  } catch {
    return {
      totalScanned: 0,
      validNumbers: 0,
      invalidNumbers: 0,
      completedCalls: 0,
      pendingCalls: 0,
      skippedCalls: 0,
    };
  }
}

/**
 * Clears saved contacts or all local SmartDial stores.
 */
export async function clearAllContacts() {
  return runTransaction([STORES.CONTACTS, STORES.APP_STATE], 'readwrite', async (tx) => {
    tx.objectStore(STORES.CONTACTS).clear();
    tx.objectStore(STORES.APP_STATE).clear();
  });
}

export async function clearCallHistory() {
  return runTransaction([STORES.CALL_HISTORY], 'readwrite', async (tx) => {
    tx.objectStore(STORES.CALL_HISTORY).clear();
  });
}

export async function clearAllData() {
  return runTransaction(
    [STORES.SCANS, STORES.CONTACTS, STORES.CALL_HISTORY, STORES.APP_STATE],
    'readwrite',
    async (tx) => {
      tx.objectStore(STORES.SCANS).clear();
      tx.objectStore(STORES.CONTACTS).clear();
      tx.objectStore(STORES.CALL_HISTORY).clear();
      tx.objectStore(STORES.APP_STATE).clear();
    }
  );
}
