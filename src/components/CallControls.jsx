import {
  ChevronLeft,
  ChevronRight,
  Pause,
  PhoneCall,
  Play,
  SkipForward,
  Square,
} from 'lucide-react';

/**
 * Large, thumb-friendly one-handed controls for the sequential SIM calling workflow.
 */
export default function CallControls({
  sessionStatus,
  hasCurrent,
  hasPrevious,
  hasNext,
  dialAttempted,
  onStartOrDial,
  onNext,
  onNextWithoutDial,
  onPrevious,
  onSkip,
  onPause,
  onResume,
  onEndSession,
}) {
  const isPaused = sessionStatus === 'paused';
  const isActive = sessionStatus === 'active';

  return (
    <div className="space-y-3">
      {/* Primary Call Action */}
      <button
        type="button"
        disabled={!hasCurrent || isPaused}
        onClick={onStartOrDial}
        className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PhoneCall className="h-6 w-6" />
        {isActive
          ? dialAttempted
            ? 'Redial Current Number'
            : 'Call Current Number'
          : 'Start Calling'}
      </button>

      {/* Primary Sequential Navigation Row */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          disabled={!hasPrevious}
          onClick={onPrevious}
          className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </button>

        <button
          type="button"
          disabled={!hasCurrent || isPaused}
          onClick={onSkip}
          className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-amber-900/60 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950"
        >
          <SkipForward className="h-4 w-4" />
          Skip
        </button>

        <button
          type="button"
          disabled={!hasCurrent || isPaused}
          onClick={onNext}
          className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {hasNext ? (isActive ? 'Next & Call' : 'Next') : 'Finish'}
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Optional Move Next Without Dialing (helpful for desktop review or post-call logging) */}
      {isActive && hasNext && (
        <button
          type="button"
          onClick={onNextWithoutDial}
          className="flex min-h-[42px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Save Outcome &amp; Move to Next (Without Auto-Dial)
        </button>
      )}

      {/* Session Lifecycle Controls: Pause / Resume / End Session */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        {isPaused ? (
          <button
            type="button"
            disabled={!hasCurrent}
            onClick={onResume}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <Play className="h-4 w-4" />
            Resume
          </button>
        ) : (
          <button
            type="button"
            disabled={!hasCurrent || sessionStatus === 'idle' || sessionStatus === 'completed'}
            onClick={onPause}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Pause className="h-4 w-4" />
            Pause
          </button>
        )}

        <button
          type="button"
          disabled={sessionStatus === 'idle'}
          onClick={onEndSession}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
        >
          <Square className="h-4 w-4" />
          End Session
        </button>
      </div>
    </div>
  );
}
