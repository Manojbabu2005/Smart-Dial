import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * Lightweight in-memory IndexedDB shim for Node unit tests of storageService.js.
 */
function createInMemoryIndexedDB() {
  const databases = new Map();

  function makeRequest(executor) {
    const req = { result: undefined, error: null, onsuccess: null, onerror: null, onupgradeneeded: null };
    queueMicrotask(() => executor(req));
    return req;
  }

  function createObjectStore(storeData) {
    return {
      createIndex() {},
      put(value) {
        const key = value.id ?? value.key;
        storeData.set(key, structuredClone(value));
        return makeRequest((req) => {
          req.result = key;
          req.onsuccess?.({ target: req });
        });
      },
      get(key) {
        return makeRequest((req) => {
          req.result = storeData.has(key) ? structuredClone(storeData.get(key)) : undefined;
          req.onsuccess?.({ target: req });
        });
      },
      getAll() {
        return makeRequest((req) => {
          req.result = Array.from(storeData.values()).map((v) => structuredClone(v));
          req.onsuccess?.({ target: req });
        });
      },
      delete(key) {
        storeData.delete(key);
        return makeRequest((req) => {
          req.onsuccess?.({ target: req });
        });
      },
      clear() {
        storeData.clear();
        return makeRequest((req) => {
          req.onsuccess?.({ target: req });
        });
      },
    };
  }

  return {
    open(name) {
      return makeRequest((req) => {
        let stores = databases.get(name);
        const needsUpgrade = !stores;
        if (!stores) {
          stores = new Map();
          databases.set(name, stores);
        }

        const db = {
          objectStoreNames: {
            contains: (storeName) => stores.has(storeName),
          },
          createObjectStore(storeName) {
            const map = new Map();
            stores.set(storeName, map);
            return createObjectStore(map);
          },
          transaction(storeNames) {
            const tx = {
              oncomplete: null,
              onerror: null,
              onabort: null,
              abort() {},
              objectStore(storeName) {
                return createObjectStore(stores.get(storeName));
              },
            };
            setTimeout(() => tx.oncomplete?.(), 5);
            return tx;
          },
          close() {},
          onversionchange: null,
        };

        req.result = db;
        if (needsUpgrade) {
          req.onupgradeneeded?.({ target: req });
        }
        req.onsuccess?.({ target: req });
      });
    },
  };
}

globalThis.indexedDB = createInMemoryIndexedDB();

const storage = await import('../src/services/storageService.js');

test('storageService saves scanned batch, updates, deduplicates, reorders, and summarizes', async () => {
  await storage.clearAllData();

  const saved = await storage.saveScannedBatch({
    valid: [
      { number: '9876543210', original: '+91 98765 43210', approved: true },
      { number: '8123456789', original: '8123456789', approved: true },
    ],
    invalid: [{ number: '98765O4321', original: '98765O4321', reason: 'Contains letters' }],
    includeInvalid: true,
    rawText: '+91 98765 43210\n8123456789\n98765O4321',
  });

  assert.equal(saved.savedValid, 2);
  assert.equal(saved.savedInvalid, 1);

  // Saving the same valid number again skips existing duplicates
  const secondSave = await storage.saveScannedBatch({
    valid: [{ number: '9876543210', original: '9876543210', approved: true }],
    invalid: [],
  });
  assert.equal(secondSave.savedValid, 0);
  assert.equal(secondSave.skippedExisting, 1);

  let contacts = await storage.getAllContacts();
  assert.equal(contacts.length, 3);

  // Edit invalid contact to valid number -> becomes valid & approved
  const invalidContact = contacts.find((c) => c.validationStatus === 'invalid');
  const updated = await storage.updateContact(invalidContact.id, { number: '7012345678' });
  assert.equal(updated.validationStatus, 'valid');
  assert.equal(updated.approved, true);

  // Reorder contacts in reverse
  contacts = await storage.getAllContacts();
  const reversedIds = [...contacts].reverse().map((c) => c.id);
  await storage.reorderContacts(reversedIds);
  const reordered = await storage.getAllContacts();
  assert.deepEqual(
    reordered.map((c) => c.id),
    reversedIds
  );

  // Dashboard summary reflects all 3 valid pending contacts
  const summary = await storage.getDashboardSummary();
  assert.equal(summary.totalScanned, 3);
  assert.equal(summary.validNumbers, 3);
  assert.equal(summary.invalidNumbers, 0);
  assert.equal(summary.pendingCalls, 3);

  // Delete one contact
  await storage.deleteContacts([reordered[0].id]);
  const afterDelete = await storage.getAllContacts();
  assert.equal(afterDelete.length, 2);

  // Record call update & verify call history + session persistence
  const target = afterDelete[0];
  await storage.recordCallUpdate({
    contactId: target.id,
    callingStatus: 'completed',
    outcome: 'Interested',
    notes: 'Requested brochure',
  });

  const history = await storage.getCallHistory();
  assert.equal(history.length, 1);
  assert.equal(history[0].contactId, target.id);
  assert.equal(history[0].outcome, 'Interested');
  assert.equal(history[0].notes, 'Requested brochure');

  await storage.saveCallingSession({
    status: 'paused',
    currentContactId: target.id,
    dialAttemptedForId: target.id,
  });
  const session = await storage.getCallingSession();
  assert.equal(session.status, 'paused');
  assert.equal(session.currentContactId, target.id);
});
