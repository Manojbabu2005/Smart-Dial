import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  PhoneCall,
  PhoneForwarded,
  ScanText,
  SkipForward,
  Smartphone,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import ProgressIndicator from '../components/ProgressIndicator';
import { getDashboardSummary } from '../services/storageService';

/**
 * Main Dashboard displaying telecalling metrics, quick-start actions,
 * and workflow progress.
 */
export default function Dashboard() {
  const [summary, setSummary] = useState({
    totalScanned: 0,
    validNumbers: 0,
    invalidNumbers: 0,
    completedCalls: 0,
    pendingCalls: 0,
    skippedCalls: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getDashboardSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalActionable = summary.completedCalls + summary.pendingCalls + summary.skippedCalls;
  const completionPct =
    totalActionable > 0
      ? Math.round(((summary.completedCalls + summary.skippedCalls) / totalActionable) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Hero / Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
              <Smartphone className="h-3.5 w-3.5" />
              Android Telecaller Workspace
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Scan customer number sheets, verify Indian mobile numbers, and dial sequentially via your phone&apos;s SIM dialer.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:shrink-0">
            <Link
              to="/scan"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <ScanText className="h-5 w-5" />
              Scan Contacts
            </Link>
            <Link
              to="/calling"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <PhoneForwarded className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              Start Calling
            </Link>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <ProgressIndicator
            label="Queue Completion"
            value={completionPct}
            statusText={`${summary.completedCalls + summary.skippedCalls} / ${totalActionable} processed`}
          />
        </div>
      </section>

      {/* Metrics Grid */}
      <section aria-label="Call and scan metrics">
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <StatCard
              label="Total Scanned"
              value={summary.totalScanned}
              helper="Extracted candidates"
              icon={Users}
              tone="blue"
            />
            <StatCard
              label="Valid Numbers"
              value={summary.validNumbers}
              helper="10-digit Indian mobile"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Invalid Numbers"
              value={summary.invalidNumbers}
              helper="Flagged for review"
              icon={AlertCircle}
              tone="rose"
            />
            <StatCard
              label="Completed Calls"
              value={summary.completedCalls}
              helper="Dialed & logged"
              icon={PhoneCall}
              tone="indigo"
            />
            <StatCard
              label="Pending Calls"
              value={summary.pendingCalls}
              helper="Ready in queue"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              label="Skipped Calls"
              value={summary.skippedCalls}
              helper="Deferred by caller"
              icon={SkipForward}
              tone="slate"
            />
          </div>
        )}
      </section>

      {/* Quick Workflow Guide */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            How SmartDial Works
          </h2>
          <ol className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                1
              </span>
              <span>
                <strong className="text-slate-900 dark:text-white">Scan Image:</strong> Capture a photo with your phone camera or upload a screenshot/sheet of mobile numbers.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                2
              </span>
              <span>
                <strong className="text-slate-900 dark:text-white">Validate &amp; Approve:</strong> Automatically remove duplicates, reject non-mobile numbers, and fix any OCR typos.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                3
              </span>
              <span>
                <strong className="text-slate-900 dark:text-white">Sequential SIM Calling:</strong> Tap Call to open Android&apos;s dialer, finish your call, return to SmartDial, log the outcome, and tap Next.
              </span>
            </li>
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Browser &amp; SIM Dialing Notice
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            For privacy and browser security reasons, web apps cannot monitor phone call audio, detect when a normal SIM call ends, or auto-dial without your tap.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            SmartDial uses a reliable <strong className="text-slate-900 dark:text-white">caller-controlled queue</strong>: every dial action opens your native Android dialer safely, and your queue state stays saved locally on your device.
          </p>
        </div>
      </section>
    </div>
  );
}
