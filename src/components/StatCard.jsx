const TONE_STYLES = {
  blue: {
    badge: 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400',
    border: 'border-slate-200 dark:border-slate-800',
  },
  emerald: {
    badge: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    border: 'border-slate-200 dark:border-slate-800',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
    border: 'border-slate-200 dark:border-slate-800',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    border: 'border-slate-200 dark:border-slate-800',
  },
  slate: {
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-800',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    border: 'border-slate-200 dark:border-slate-800',
  },
};

/**
 * Reusable metric card for dashboard KPIs and summaries.
 */
export default function StatCard({ label, value, helper, icon: Icon, tone = 'blue' }) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.blue;

  return (
    <div
      className={`rounded-2xl border bg-white p-4 shadow-xs transition-colors sm:p-5 dark:bg-slate-900 ${styles.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.badge}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {helper && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{helper}</p>
      )}
    </div>
  );
}
