import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CopyCheck,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { formatDisplayNumber } from '../utils/formatNumber';

const TABS = [
  { id: 'valid', label: 'Valid Numbers', tone: 'emerald' },
  { id: 'invalid', label: 'Invalid Numbers', tone: 'rose' },
  { id: 'duplicates', label: 'Duplicate Numbers', tone: 'amber' },
];

/**
 * Categorized review UI for extracted mobile numbers (Valid, Invalid, Duplicate)
 * with inline editing, deletion, manual addition, and approval toggles.
 */
export default function NumberValidationPanel({
  results,
  onToggleApprove,
  onApproveAll,
  onEditEntry,
  onDeleteEntry,
  onClearCategory,
  onAddManualNumber,
}) {
  const [activeTab, setActiveTab] = useState('valid');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [manualInput, setManualInput] = useState('');

  const { valid, invalid, duplicates } = results;
  const approvedCount = valid.filter((item) => item.approved).length;
  const currentList = results[activeTab] || [];

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setEditValue(entry.number || entry.original || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const saveEdit = (id) => {
    if (!editValue.trim()) return;
    onEditEntry(id, editValue);
    setEditingId(null);
    setEditValue('');
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    onAddManualNumber(manualInput);
    setManualInput('');
  };

  const tabCount = {
    valid: valid.length,
    invalid: invalid.length,
    duplicates: duplicates.length,
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            Extracted &amp; Validated Numbers
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Only valid and approved 10-digit Indian mobile numbers can be called.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {approvedCount} of {valid.length} approved
        </div>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = tabCount[tab.id];
          const activeClasses =
            tab.tone === 'emerald'
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-200'
              : tab.tone === 'rose'
                ? 'border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-500/70 dark:bg-rose-950/60 dark:text-rose-200'
                : 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500/70 dark:bg-amber-950/60 dark:text-amber-200';

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors sm:flex-row sm:gap-2 ${
                isActive
                  ? activeClasses
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-xs font-semibold sm:text-sm">{tab.label.split(' ')[0]}</span>
              <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-900/80 dark:text-slate-100">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Manual Number Entry */}
      <form onSubmit={handleManualSubmit} className="flex gap-2">
        <input
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          placeholder="Add mobile number manually (e.g. +91 98765 43210)"
          aria-label="Add mobile number manually"
          className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      {/* Bulk Toolbar */}
      {currentList.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 py-2.5 dark:border-slate-800">
          {activeTab === 'valid' ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onApproveAll(true)}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                Approve All
              </button>
              <button
                type="button"
                onClick={() => onApproveAll(false)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Unapprove All
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeTab === 'invalid'
                ? 'Edit an invalid number to fix OCR typos, or delete it.'
                : 'Duplicate occurrences are excluded from the valid queue.'}
            </p>
          )}

          {activeTab !== 'valid' && (
            <button
              type="button"
              onClick={() => onClearCategory(activeTab)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear {activeTab === 'invalid' ? 'Invalid' : 'Duplicates'}
            </button>
          )}
        </div>
      )}

      {/* List */}
      {currentList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
          No numbers in the {activeTab} category.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {currentList.map((entry, idx) => {
            const isEditing = editingId === entry.id;

            return (
              <li
                key={entry.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                  {activeTab === 'valid' ? (
                    <input
                      type="checkbox"
                      checked={Boolean(entry.approved)}
                      onChange={() => onToggleApprove(entry.id)}
                      aria-label={`Approve ${entry.number}`}
                      className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-blue-600 focus:ring-blue-500 sm:mt-0"
                    />
                  ) : activeTab === 'invalid' ? (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500 sm:mt-0" />
                  ) : (
                    <CopyCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-500 sm:mt-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(entry.id);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          autoFocus
                          aria-label="Edit mobile number"
                          className="min-h-[40px] w-full max-w-xs rounded-lg border border-blue-500 bg-white px-3 font-mono text-sm text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(entry.id)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-400">
                            #{idx + 1}
                          </span>
                          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                            {activeTab === 'invalid'
                              ? entry.number || entry.original
                              : formatDisplayNumber(entry.number)}
                          </span>
                          {activeTab === 'valid' && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                entry.approved
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {entry.approved ? 'Approved' : 'Unapproved'}
                            </span>
                          )}
                        </div>

                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {entry.reason ? (
                            <span className="text-rose-600 dark:text-rose-400">
                              {entry.reason}
                            </span>
                          ) : (
                            <>OCR raw: {entry.original}</>
                          )}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(entry)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Delete ${entry.number || entry.original}`}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
