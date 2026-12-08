import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CopyMinus,
  PhoneForwarded,
  Plus,
  ScanText,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ContactTable from '../components/ContactTable';
import {
  addManualContact,
  deleteContacts,
  getAllContacts,
  removeDuplicateContacts,
  reorderContacts,
  updateContact,
} from '../services/storageService';

export default function ContactList() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [validationFilter, setValidationFilter] = useState('all'); // all | valid | invalid
  const [statusFilter, setStatusFilter] = useState('all'); // all | pending | completed | skipped
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [newNumber, setNewNumber] = useState('');

  const loadContacts = useCallback(async () => {
    try {
      setError('');
      const rows = await getAllContacts();
      setContacts(rows);
    } catch (err) {
      setError(err?.message || 'Failed to load contacts from local storage.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const showNotice = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (validationFilter !== 'all' && c.validationStatus !== validationFilter) {
        return false;
      }
      if (statusFilter !== 'all' && c.callingStatus !== statusFilter) {
        return false;
      }
      if (query) {
        const hay = `${c.number} ${c.original} ${c.outcome} ${c.notes}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [contacts, search, validationFilter, statusFilter]);

  const canReorder =
    !search.trim() && validationFilter === 'all' && statusFilter === 'all';

  const validApprovedCount = contacts.filter(
    (c) => c.validationStatus === 'valid' && c.approved && c.callingStatus === 'pending'
  ).length;

  const handleAddNumber = async (e) => {
    e.preventDefault();
    if (!newNumber.trim()) return;
    try {
      const res = await addManualContact(newNumber);
      setNewNumber('');
      await loadContacts();
      if (res.duplicate) {
        showNotice('That mobile number is already in your contact list.');
      } else {
        showNotice('Contact added to queue.');
      }
    } catch (err) {
      setError(err?.message || 'Failed to add contact.');
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = (checked) => {
    if (!checked) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(filteredContacts.map((c) => c.id)));
  };

  const handleToggleApprove = async (contact) => {
    try {
      await updateContact(contact.id, { approved: !contact.approved });
      await loadContacts();
    } catch (err) {
      setError(err?.message || 'Unable to update approval status.');
    }
  };

  const handleEditNumber = async (id, updatedNumber) => {
    try {
      await updateContact(id, { number: updatedNumber });
      await loadContacts();
      showNotice('Contact number updated and re-validated.');
    } catch (err) {
      setError(err?.message || 'Unable to update number.');
    }
  };

  const handleDeleteOne = async (id) => {
    try {
      await deleteContacts([id]);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      await loadContacts();
      showNotice('Contact deleted.');
    } catch (err) {
      setError(err?.message || 'Failed to delete contact.');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    try {
      const count = await deleteContacts(Array.from(selectedIds));
      setSelectedIds(new Set());
      await loadContacts();
      showNotice(`Deleted ${count} selected contact(s).`);
    } catch (err) {
      setError(err?.message || 'Failed to delete selected contacts.');
    }
  };

  const handleBulkApprove = async (approved) => {
    if (selectedIds.size === 0) return;
    try {
      const targets = contacts.filter(
        (c) => selectedIds.has(c.id) && c.validationStatus === 'valid'
      );
      await Promise.all(targets.map((c) => updateContact(c.id, { approved })));
      await loadContacts();
      showNotice(
        `${approved ? 'Approved' : 'Unapproved'} ${targets.length} valid contact(s).`
      );
    } catch (err) {
      setError(err?.message || 'Failed to update selected contacts.');
    }
  };

  const handleRemoveDuplicates = async () => {
    try {
      const removed = await removeDuplicateContacts();
      await loadContacts();
      showNotice(
        removed > 0
          ? `Removed ${removed} duplicate contact(s).`
          : 'No duplicates found in your saved list.'
      );
    } catch (err) {
      setError(err?.message || 'Failed to remove duplicates.');
    }
  };

  const handleMoveContact = async (id, direction) => {
    if (!canReorder) return;
    const idx = contacts.findIndex((c) => c.id === id);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= contacts.length) return;

    const reordered = [...contacts];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    setContacts(reordered);
    try {
      await reorderContacts(reordered.map((c) => c.id));
    } catch (err) {
      setError(err?.message || 'Failed to save new queue order.');
      await loadContacts();
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            Contact List
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {contacts.length} total &middot; {validApprovedCount} valid &amp; approved pending in queue
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/scan"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ScanText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Scan More
          </Link>
          <Link
            to="/calling"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <PhoneForwarded className="h-4 w-4" />
            Start Calling
          </Link>
        </div>
      </div>

      {/* Feedback / Error banners */}
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback}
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

      {/* Search, Filters & Add Contact */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search number, outcome, or notes..."
              aria-label="Search contacts"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap gap-2 md:col-span-4">
            {['all', 'valid', 'invalid'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setValidationFilter(filter)}
                className={`min-h-[44px] flex-1 rounded-xl border px-3 text-xs font-semibold capitalize transition-colors ${
                  validationFilter === filter
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/70 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by calling status"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <form onSubmit={handleAddNumber} className="flex flex-1 gap-2 sm:max-w-md">
            <input
              type="text"
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
              placeholder="Add number manually (e.g. 9876543210)"
              className="min-h-[40px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRemoveDuplicates}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <CopyMinus className="h-4 w-4 text-amber-500" />
              Remove Duplicates
            </button>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 dark:border-blue-900/50 dark:bg-blue-950/40">
            <span className="text-xs font-semibold text-blue-800 dark:text-blue-200">
              {selectedIds.size} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkApprove(true)}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Approve Selected
              </button>
              <button
                type="button"
                onClick={() => handleBulkApprove(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Unapprove
              </button>
              <button
                type="button"
                onClick={handleBulkDelete}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </section>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      ) : (
        <ContactTable
          contacts={filteredContacts}
          selectedIds={selectedIds}
          canReorder={canReorder}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleApprove={handleToggleApprove}
          onEditNumber={handleEditNumber}
          onDeleteOne={handleDeleteOne}
          onMoveContact={handleMoveContact}
        />
      )}
    </div>
  );
}
