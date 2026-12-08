import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  History,
  PhoneOutgoing,
  ScanText,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CallControls from '../components/CallControls';
import ProgressIndicator from '../components/ProgressIndicator';
import { useCallingQueue } from '../hooks/useCallingQueue';
import { CALL_OUTCOMES } from '../services/callingService';
import { formatDisplayNumber } from '../utils/formatNumber';

const SESSION_BADGES = {
  idle: {
    label: 'Ready to Start',
    cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  active: {
    label: 'Session Active',
    cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  },
  paused: {
    label: 'Paused',
    cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  },
  completed: {
    label: 'Queue Completed',
    cls: 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
  },
};

export default function CallingScreen() {
  const {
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
  } = useCallingQueue();

  const [selectedOutcome, setSelectedOutcome] = useState('');
  const [notes, setNotes] = useState('');

  // Sync outcome & notes editor when switching between contacts in the queue
  useEffect(() => {
    setSelectedOutcome(currentContact?.outcome || '');
    setNotes(currentContact?.notes || '');
  }, [currentContact?.id, currentContact?.outcome, currentContact?.notes]);

  const processedCount = stats.completed + stats.skipped;
  const progressPct =
    stats.total > 0 ? Math.round((processedCount / stats.total) * 100) : 0;

  const badge = SESSION_BADGES[sessionStatus] || SESSION_BADGES.idle;
  const dialAttempted =
    Boolean(currentContact) && dialAttemptedForId === currentContact.id;

  const handleSaveOutcomeOnly = async () => {
    if (!currentContact) return;
    await saveCurrentOutcome({
      outcome: selectedOutcome,
      notes,
      callingStatus: 'completed',
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            <PhoneOutgoing className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            Sequential Calling
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Dial approved contacts one by one through your Android SIM dialer.
          </p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.cls}`}>
          {badge.label}
        </span>
      </div>

      {/* Notices & Errors */}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Empty Queue State */}
      {queue.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No valid &amp; approved numbers in the calling queue
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Scan an image of phone numbers or approve valid numbers on the Contact List page before starting calls.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              to="/scan"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <ScanText className="h-4 w-4" />
              Scan Contacts
            </Link>
            <Link
              to="/contacts"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Users className="h-4 w-4" />
              Manage Contact List
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Active Contact & One-Handed Calling Card */}
          <div className="space-y-5 lg:col-span-7">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <ProgressIndicator
                label={`Queue Progress (${currentIndex + 1} of ${queue.length})`}
                value={progressPct}
                statusText={`${stats.completed} done · ${stats.skipped} skipped · ${stats.pending} left`}
              />

              {currentContact && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <span>Customer #{currentIndex + 1}</span>
                    <span>&middot;</span>
                    <span className="capitalize">{currentContact.callingStatus}</span>
                  </div>

                  <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                    {formatDisplayNumber(currentContact.number)}
                  </p>

                  {dialAttempted && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                      Dialer opened &mdash; log outcome below after ending your call, then tap Next
                    </p>
                  )}

                  {sessionStatus === 'paused' && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
                      Session paused &mdash; tap Resume to continue calling
                    </p>
                  )}
                </div>
              )}

              <div className="mt-5">
                <CallControls
                  sessionStatus={sessionStatus}
                  hasCurrent={Boolean(currentContact)}
                  hasPrevious={currentIndex > 0}
                  hasNext={currentIndex < queue.length - 1}
                  dialAttempted={dialAttempted}
                  onStartOrDial={startCalling}
                  onNext={() => next({ outcome: selectedOutcome, notes, autoDial: true })}
                  onNextWithoutDial={() =>
                    next({ outcome: selectedOutcome, notes, autoDial: false })
                  }
                  onPrevious={previous}
                  onSkip={() => skip(notes)}
                  onPause={pause}
                  onResume={resume}
                  onEndSession={endSession}
                />
              </div>
            </section>

            {/* Call Outcome Tracking Card */}
            {currentContact && (
              <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                      <ClipboardCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      Call Outcome &amp; Notes
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Select an outcome after hanging up, or tap Next to save and advance.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CALL_OUTCOMES.map((outcome) => {
                    const active = selectedOutcome === outcome;
                    return (
                      <button
                        key={outcome}
                        type="button"
                        onClick={() =>
                          setSelectedOutcome((prev) => (prev === outcome ? '' : outcome))
                        }
                        className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {outcome}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="call-notes"
                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Optional Call Notes
                  </label>
                  <textarea
                    id="call-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Asked to call back tomorrow at 4 PM..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to="/history"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <History className="h-3.5 w-3.5" />
                    View Call History
                  </Link>

                  <button
                    type="button"
                    disabled={!selectedOutcome && !notes.trim()}
                    onClick={handleSaveOutcomeOnly}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-700"
                  >
                    Save Outcome
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Queue Sidebar / Jump List */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Approved Calling Queue ({queue.length})
              </h2>
              <Link
                to="/contacts"
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Edit Queue
              </Link>
            </div>

            <ul className="mt-3 max-h-[440px] space-y-2 overflow-y-auto pr-1">
              {queue.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => selectIndex(idx)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/80 dark:border-blue-500 dark:bg-blue-950/60'
                          : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-400">
                            #{idx + 1}
                          </span>
                          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                            {formatDisplayNumber(item.number)}
                          </span>
                        </div>
                        {item.outcome && (
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.outcome}
                          </p>
                        )}
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                          item.callingStatus === 'completed'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : item.callingStatus === 'skipped'
                              ? 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {item.callingStatus}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}
