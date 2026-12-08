import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  History,
  PhoneOutgoing,
  Search,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CALL_OUTCOMES } from '../services/callingService';
import { clearCallHistory, getCallHistory } from '../services/storageService';
import { downloadCallHistoryCsv } from '../utils/csvExport';
import { formatDisplayNumber } from '../utils/formatNumber';

const OUTCOME_BADGE_STYLES = {
  Interested: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  'Not Interested': 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
  'No Answer': 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  Busy: 'bg-orange-50 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300',
  'Call Back Later': 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
  'Wrong Number': 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function isWithinDateFilter(isoString, dateFilter) {
  if (dateFilter === 'all') return true;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();

  if (dateFilter === 'today') {
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  }

  if (dateFilter === '7days') {
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return date >= sevenDaysAgo;
  }

  return true;
}

export default function CallHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      setError('');
      const rows = await getCallHistory();
      setRecords(rows);
    } catch (err) {
      setError(err?.message || 'Failed to load call history from IndexedDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== 'all' && rec.callingStatus !== statusFilter) {
        return false;
      }
      if (outcomeFilter === '__none__') {
        if (rec.outcome) return false;
      } else if (outcomeFilter !== 'all' && rec.outcome !== outcomeFilter) {
        return false;
      }
      if (!isWithinDateFilter(rec.updatedAt, dateFilter)) {
        return false;
      }
      if (query) {
        const hay = `${rec.number} ${rec.callingStatus} ${rec.outcome} ${rec.notes}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [records, search, statusFilter, outcomeFilter, dateFilter]);

  const outcomeSummary = useMemo(() => {
    const counts = {
      completed: 0,
      skipped: 0,
      Interested: 0,
      'Call Back Later': 0,
    };
    for (const rec of filteredRecords) {
      if (rec.callingStatus === 'completed') counts.completed += 1;
      if (rec.callingStatus === 'skipped') counts.skipped += 1;
      if (rec.outcome === 'Interested') counts.Interested += 1;
      if (rec.outcome === 'Call Back Later') counts['Call Back Later'] += 1;
    }
    return counts;
  }, [filteredRecords]);

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;
    const filename = downloadCallHistoryCsv(filteredRecords);
    showNotice(`Exported ${filteredRecords.length} record(s) to ${filename}.`);
  };

  const handleClearHistory = async () => {
    try {
      await clearCallHistory();
      setConfirmClear(false);
      await loadHistory();
      showNotice('Call history cleared.');
    } catch (err) {
      setError(err?.message || 'Failed to clear call history.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            <History className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            Call History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review logged calls, filter by outcome or date, and export reports to CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filteredRecords.length === 0}
            onClick={handleExportCsv}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV ({filteredRecords.length})
          </button>

          {records.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="min-h-[40px] rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
                Clear History
              </button>
            )
          )}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Quick Summary Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Matching Logs</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {filteredRecords.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed</p>
          <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {outcomeSummary.completed}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Interested</p>
          <p className="mt-1 text-xl font-bold text-blue-600 dark:text-blue-400">
            {outcomeSummary.Interested}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Callbacks / Skipped</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            {outcomeSummary['Call Back Later']} <span className="text-sm font-normal text-slate-400">/ {outcomeSummary.skipped}</span>
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search number or notes..."
            aria-label="Search call history"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by call status"
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="skipped">Skipped</option>
        </select>

        <select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
          aria-label="Filter by call outcome"
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="all">All Outcomes</option>
          {CALL_OUTCOMES.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
          <option value="__none__">No Outcome</option>
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date range"
          className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="all">All Dates</option>
          <option value="today">Today</option>
          <option value="7days">Last 7 Days</option>
        </select>
      </section>

      {/* Records */}
      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      ) : filteredRecords.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {records.length === 0 ? 'No call records yet' : 'No records match your filters'}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {records.length === 0
              ? 'Call outcomes and skipped numbers logged from the Calling screen will appear here.'
              : 'Try clearing the search query or filters.'}
          </p>
          {records.length === 0 && (
            <Link
              to="/calling"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <PhoneOutgoing className="h-4 w-4" />
              Go to Calling Screen
            </Link>
          )}
        </section>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-2.5 md:hidden">
            {filteredRecords.map((rec) => (
              <article
                key={rec.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                    {formatDisplayNumber(rec.number)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      rec.callingStatus === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {rec.callingStatus}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {rec.outcome ? (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        OUTCOME_BADGE_STYLES[rec.outcome] ||
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {rec.outcome}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">No outcome logged</span>
                  )}
                </div>

                {rec.notes && (
                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                    {rec.notes}
                  </p>
                )}

                <p className="mt-2 text-[11px] text-slate-400">
                  Updated: {formatDateTime(rec.updatedAt)}
                </p>
              </article>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs md:block dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-4 py-3.5">Customer Number</th>
                  <th className="px-4 py-3.5">Call Status</th>
                  <th className="px-4 py-3.5">Call Outcome</th>
                  <th className="px-4 py-3.5">Updated At</th>
                  <th className="px-4 py-3.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-900 dark:text-white">
                      {formatDisplayNumber(rec.number)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          rec.callingStatus === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {rec.callingStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {rec.outcome ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            OUTCOME_BADGE_STYLES[rec.outcome] ||
                            'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {rec.outcome}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {formatDateTime(rec.updatedAt)}
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {rec.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
