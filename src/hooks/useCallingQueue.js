import { useCallback, useEffect, useMemo, useState } from 'react';
import { canInitiateCall, openDialer } from '../services/callingService';
import {
  clearCallingSession,
  getAllContacts,
  getCallingSession,
  recordCallUpdate,
  saveCallingSession,
} from '../services/storageService';

/**
 * Manages the sequential SIM calling queue, persistent session state in IndexedDB,
 * and safe user-controlled dialer transitions.
 */
export function useCallingQueue() {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionStatus, setSessionStatus] = useState('idle'); // idle | active | paused | completed
  const [dialAttemptedForId, setDialAttemptedForId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const showNotice = useCallback((msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  }, []);

  const loadQueue = useCallback(async () => {
    try {
      setError('');
      const [allContacts, savedSession] = await Promise.all([
        getAllContacts(),
        getCallingSession(),
      ]);

      const callable = allContacts.filter(canInitiateCall);
      setQueue(callable);

      if (callable.length === 0) {
        setCurrentIndex(0);
        setSessionStatus('idle');
        setDialAttemptedForId(null);
        return;
      }

      let restoredIndex = callable.findIndex(
        (c) => c.id === savedSession?.currentContactId
      );
      if (restoredIndex < 0) {
        restoredIndex = callable.findIndex((c) => c.callingStatus === 'pending');
        if (restoredIndex < 0) restoredIndex = 0;
      }

      setCurrentIndex(restoredIndex);
      setSessionStatus(savedSession?.status || 'idle');
      setDialAttemptedForId(savedSession?.dialAttemptedForId || null);
    } catch (err) {
      setError(err?.message || 'Failed to load calling queue from IndexedDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const currentContact = queue[currentIndex] || null;

  const stats = useMemo(() => {
    const completed = queue.filter((c) => c.callingStatus === 'completed').length;
    const skipped = queue.filter((c) => c.callingStatus === 'skipped').length;
    const pending = queue.filter((c) => c.callingStatus === 'pending').length;
    return {
      total: queue.length,
      completed,
      skipped,
      pending,
    };
  }, [queue]);

  const persistSession = useCallback(
    async (nextStatus, contactId, nextDialAttemptedId) => {
      try {
        await saveCallingSession({
          status: nextStatus,
          currentContactId: contactId || null,
          dialAttemptedForId: nextDialAttemptedId || null,
          startedAt: nextStatus === 'active' ? new Date().toISOString() : null,
        });
      } catch {
        // Keep in-memory session working even if background persistence fails
      }
    },
    []
  );

  const launchDialerFor = useCallback(
    (contact, nextStatus = 'active') => {
      if (!canInitiateCall(contact)) {
        setError('Blocked dial attempt: number is invalid or unapproved.');
        return false;
      }

      setError('');
      const res = openDialer(contact);

      if (!res.launched) {
        // Never skip or advance when dialer launch fails or is cancelled
        setError(res.error || 'Could not launch dialer. Number remains in queue.');
        return false;
      }

      setSessionStatus(nextStatus);
      setDialAttemptedForId(contact.id);
      persistSession(nextStatus, contact.id, contact.id);
      return true;
    },
    [persistSession]
  );

  const startCalling = useCallback(() => {
    if (!currentContact) return;
    launchDialerFor(currentContact, 'active');
  }, [currentContact, launchDialerFor]);

  const saveCurrentOutcome = useCallback(
    async ({ outcome, notes, callingStatus = 'completed' }) => {
      if (!currentContact) return null;
      setError('');
      try {
        const { contact: updated } = await recordCallUpdate({
          contactId: currentContact.id,
          callingStatus,
          outcome,
          notes,
        });

        setQueue((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showNotice('Call outcome saved.');
        return updated;
      } catch (err) {
        setError(err?.message || 'Failed to save call outcome.');
        return null;
      }
    },
    [currentContact, showNotice]
  );

  const next = useCallback(
    async ({ outcome = '', notes = '', autoDial = true } = {}) => {
      if (!currentContact) return;
      if (sessionStatus === 'paused') {
        setError('Queue is paused. Tap Resume before moving to the next call.');
        return;
      }

      setError('');

      const nextIndex = currentIndex + 1;
      const hasNext = nextIndex < queue.length;
      const nextContact = hasNext ? queue[nextIndex] : null;

      // Launch dialer synchronously on user gesture when moving to next in an active session
      let nextDialedId = null;
      if (hasNext && autoDial && sessionStatus === 'active') {
        const res = openDialer(nextContact);
        if (!res.launched) {
          setError(res.error || 'Dialer did not open. Next contact stays selected.');
          return;
        }
        nextDialedId = nextContact.id;
      }

      try {
        // Persist outcome for the contact we just finished if an outcome was picked or dialer was launched
        const shouldCompleteCurrent =
          Boolean(outcome) ||
          dialAttemptedForId === currentContact.id ||
          currentContact.callingStatus === 'completed';

        if (shouldCompleteCurrent) {
          const { contact: updated } = await recordCallUpdate({
            contactId: currentContact.id,
            callingStatus: 'completed',
            outcome: outcome || currentContact.outcome || '',
            notes: notes !== undefined ? notes : currentContact.notes || '',
          });

          setQueue((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }

        if (hasNext) {
          setCurrentIndex(nextIndex);
          setDialAttemptedForId(nextDialedId);
          await persistSession(sessionStatus, nextContact.id, nextDialedId);
        } else {
          setSessionStatus('completed');
          setDialAttemptedForId(null);
          await persistSession('completed', currentContact.id, null);
          showNotice('All contacts in the queue have been processed.');
        }
      } catch (err) {
        setError(err?.message || 'Failed to advance calling queue.');
      }
    },
    [currentContact, currentIndex, dialAttemptedForId, persistSession, queue, sessionStatus, showNotice]
  );

  const previous = useCallback(async () => {
    if (currentIndex <= 0) return;
    setError('');
    const prevIndex = currentIndex - 1;
    const prevContact = queue[prevIndex];
    setCurrentIndex(prevIndex);
    setDialAttemptedForId(null);
    await persistSession(sessionStatus, prevContact.id, null);
  }, [currentIndex, persistSession, queue, sessionStatus]);

  const skip = useCallback(
    async (notes = '') => {
      if (!currentContact) return;
      setError('');
      try {
        const { contact: updated } = await recordCallUpdate({
          contactId: currentContact.id,
          callingStatus: 'skipped',
          outcome: '',
          notes,
        });

        setQueue((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );

        if (currentIndex + 1 < queue.length) {
          const nextIdx = currentIndex + 1;
          const nextContact = queue[nextIdx];
          setCurrentIndex(nextIdx);
          setDialAttemptedForId(null);
          await persistSession(sessionStatus, nextContact.id, null);
          showNotice('Contact skipped. Moved to next number.');
        } else {
          setSessionStatus('completed');
          setDialAttemptedForId(null);
          await persistSession('completed', currentContact.id, null);
          showNotice('Skipped last contact in queue.');
        }
      } catch (err) {
        setError(err?.message || 'Failed to skip contact.');
      }
    },
    [currentContact, currentIndex, persistSession, queue, sessionStatus, showNotice]
  );

  const pause = useCallback(async () => {
    setError('');
    setSessionStatus('paused');
    await persistSession('paused', currentContact?.id || null, dialAttemptedForId);
    showNotice('Calling session paused. Your position is saved.');
  }, [currentContact, dialAttemptedForId, persistSession, showNotice]);

  const resume = useCallback(async () => {
    setError('');
    setSessionStatus('active');
    await persistSession('active', currentContact?.id || null, dialAttemptedForId);
    showNotice('Calling session resumed.');
  }, [currentContact, dialAttemptedForId, persistSession, showNotice]);

  const endSession = useCallback(async () => {
    setError('');
    setSessionStatus('idle');
    setDialAttemptedForId(null);
    await clearCallingSession();
    showNotice('Calling session ended. Progress saved.');
  }, [showNotice]);

  const selectIndex = useCallback(
    async (idx) => {
      if (idx < 0 || idx >= queue.length) return;
      setError('');
      setCurrentIndex(idx);
      setDialAttemptedForId(null);
      await persistSession(sessionStatus, queue[idx].id, null);
    },
    [persistSession, queue, sessionStatus]
  );

  return {
    queue,
    currentIndex,
    currentContact,
    sessionStatus,
    dialAttemptedForId,
    stats,
    loading,
    error,
    notice,
    startCalling,
    next,
    previous,
    skip,
    pause,
    resume,
    endSession,
    saveCurrentOutcome,
    selectIndex,
    reloadQueue: loadQueue,
  };
}
