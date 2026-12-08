import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { formatDisplayNumber } from '../utils/formatNumber';

const CALLING_STATUS_BADGE = {
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  calling: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  skipped: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

/**
 * Responsive contact management list: mobile cards on small screens and
 * a full table on medium+ screens. Supports inline edit, delete, selection,
 * approval toggle, and queue reordering.
 */
export default function ContactTable({
  contacts,
  selectedIds,
  canReorder,
  onToggleSelect,
  onToggleSelectAll,
  onToggleApprove,
  onEditNumber,
  onDeleteOne,
  onMoveContact,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const allSelected =
    contacts.length > 0 && contacts.every((c) => selectedIds.has(c.id));

  const startEdit = (contact) => {
    setEditingId(contact.id);
    setEditValue(contact.number || contact.original || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const saveEdit = (id) => {
    if (!editValue.trim()) return;
    onEditNumber(id, editValue);
    setEditingId(null);
    setEditValue('');
  };

  if (contacts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        No contacts match your current view. Scan an image or add a number above.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Select-All Bar */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 md:hidden dark:border-slate-800 dark:bg-slate-900">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={(e) => onToggleSelectAll(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Select all visible ({contacts.length})
        </label>
        {!canReorder && (
          <span className="text-[11px] text-slate-400">Clear filters to reorder</span>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="space-y-2.5 md:hidden">
        {contacts.map((contact, idx) => {
          const isEditing = editingId === contact.id;
          const isValid = contact.validationStatus === 'valid';

          return (
            <article
              key={contact.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(contact.id)}
                    onChange={() => onToggleSelect(contact.id)}
                    aria-label={`Select contact ${contact.number}`}
                    className="mt-1 h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400">
                        #{idx + 1}
                      </span>
                      {!isEditing && (
                        <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                          {isValid ? formatDisplayNumber(contact.number) : contact.number}
                        </span>
                      )}
                    </div>
                    {contact.validationReason && !isEditing && (
                      <p className="mt-0.5 text-xs text-rose-600 dark:text-rose-400">
                        {contact.validationReason}
                      </p>
                    )}
                  </div>
                </div>

                {canReorder && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveContact(contact.id, 'up')}
                      aria-label="Move up in queue"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === contacts.length - 1}
                      onClick={() => onMoveContact(contact.id, 'down')}
                      aria-label="Move down in queue"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(contact.id);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                    className="min-h-[42px] flex-1 rounded-xl border border-blue-500 bg-white px-3 font-mono text-sm text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(contact.id)}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white"
                  >
                    <Check className="h-4 w-4" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-slate-300 px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    isValid
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  }`}
                >
                  {isValid ? 'Valid' : 'Invalid'}
                </span>

                {isValid && (
                  <button
                    type="button"
                    onClick={() => onToggleApprove(contact)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      contact.approved
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {contact.approved ? 'Approved' : 'Unapproved'}
                  </button>
                )}

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    CALLING_STATUS_BADGE[contact.callingStatus] || CALLING_STATUS_BADGE.pending
                  }`}
                >
                  {contact.callingStatus || 'pending'}
                </span>

                {contact.outcome && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    {contact.outcome}
                  </span>
                )}
              </div>

              {!isEditing && (
                <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => startEdit(contact)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteOne(contact.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Desktop Table View */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs md:block dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onToggleSelectAll(e.target.checked)}
                  aria-label="Select all visible contacts"
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th className="px-3 py-3.5">S.No</th>
              <th className="px-4 py-3.5">Mobile Number</th>
              <th className="px-4 py-3.5">Validation</th>
              <th className="px-4 py-3.5">Calling Status</th>
              <th className="px-4 py-3.5">Outcome</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {contacts.map((contact, idx) => {
              const isEditing = editingId === contact.id;
              const isValid = contact.validationStatus === 'valid';

              return (
                <tr
                  key={contact.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(contact.id)}
                      onChange={() => onToggleSelect(contact.id)}
                      aria-label={`Select ${contact.number}`}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-500 dark:text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(contact.id);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          autoFocus
                          className="h-9 w-44 rounded-lg border border-blue-500 bg-white px-2.5 font-mono text-sm text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(contact.id)}
                          className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {isValid ? formatDisplayNumber(contact.number) : contact.number}
                        </span>
                        {contact.validationReason && (
                          <p className="text-xs text-rose-600 dark:text-rose-400">
                            {contact.validationReason}
                          </p>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isValid
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                        }`}
                      >
                        {isValid ? 'Valid' : 'Invalid'}
                      </span>
                      {isValid && (
                        <button
                          type="button"
                          onClick={() => onToggleApprove(contact)}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                            contact.approved
                              ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/70 dark:text-blue-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                          title="Click to toggle calling approval"
                        >
                          {contact.approved ? 'Approved' : 'Unapproved'}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        CALLING_STATUS_BADGE[contact.callingStatus] || CALLING_STATUS_BADGE.pending
                      }`}
                    >
                      {contact.callingStatus || 'pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {contact.outcome || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {canReorder && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveContact(contact.id, 'up')}
                            title="Move up"
                            aria-label="Move up"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === contacts.length - 1}
                            onClick={() => onMoveContact(contact.id, 'down')}
                            title="Move down"
                            aria-label="Move down"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(contact)}
                        title="Edit number"
                        aria-label="Edit number"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOne(contact.id)}
                        title="Delete contact"
                        aria-label="Delete contact"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
