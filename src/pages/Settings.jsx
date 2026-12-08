import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Moon,
  Settings as SettingsIcon,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  clearAllContacts,
  clearAllData,
  getDashboardSummary,
} from '../services/storageService';

export default function Settings({ theme, onToggleTheme }) {
  const [storedCount, setStoredCount] = useState(0);
  const [confirmMode, setConfirmMode] = useState(null); // null | 'contacts' | 'all'
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const refreshCount = async () => {
    try {
      const summary = await getDashboardSummary();
      setStoredCount(summary.totalScanned);
    } catch (err) {
      setError(err?.message || 'Unable to read local storage status.');
    }
  };

  useEffect(() => {
    refreshCount();
  }, []);

  const handleClearContacts = async () => {
    try {
      setError('');
      await clearAllContacts();
      setConfirmMode(null);
      await refreshCount();
      setNotice('Contact list and active calling session cleared.');
    } catch (err) {
      setError(err?.message || 'Failed to clear contact list.');
    }
  };

  const handleClearAll = async () => {
    try {
      setError('');
      await clearAllData();
      setConfirmMode(null);
      await refreshCount();
      setNotice('All local SmartDial data cleared from IndexedDB.');
    } catch (err) {
      setError(err?.message || 'Failed to reset local data.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <SettingsIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Configure appearance and manage locally stored contacts on your device.
        </p>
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

      {/* Appearance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Appearance Theme
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Switch between light and dark interface modes.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-blue-600" />
                Dark Mode
              </>
            )}
          </button>
        </div>
      </section>

      {/* Local Storage / IndexedDB */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Database className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              Local Device Storage (IndexedDB)
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Customer numbers and calling progress stay stored offline in your browser. Currently storing{' '}
              <strong className="text-slate-800 dark:text-slate-200">{storedCount}</strong>{' '}
              contact(s).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {confirmMode === 'contacts' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                Clear all contacts &amp; active queue?
              </span>
              <button
                type="button"
                onClick={handleClearContacts}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Clear Contacts
              </button>
              <button
                type="button"
                onClick={() => setConfirmMode(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmMode('contacts')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
              Clear Contact List
            </button>
          )}

          {confirmMode === 'all' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                Erase contacts, scans, and call history?
              </span>
              <button
                type="button"
                onClick={handleClearAll}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Reset All
              </button>
              <button
                type="button"
                onClick={() => setConfirmMode(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmMode('all')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Reset All Local Data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
