import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Filter,
  RotateCcw,
  Save,
  ScanText,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ImageUploader from '../components/ImageUploader';
import NumberValidationPanel from '../components/NumberValidationPanel';
import ProgressIndicator from '../components/ProgressIndicator';
import {
  extractAndValidateNumbers,
  recategorizeEntries,
} from '../services/numberService';
import { extractTextFromImage } from '../services/ocrService';
import { saveScannedBatch } from '../services/storageService';

const EMPTY_RESULTS = {
  valid: [],
  invalid: [],
  duplicates: [],
  stats: { total: 0, valid: 0, invalid: 0, duplicates: 0 },
};

export default function ScanContacts() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [preprocess, setPreprocess] = useState(true);

  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState({ progress: 0, status: '' });
  const [error, setError] = useState('');

  const [rawText, setRawText] = useState('');
  const [editedText, setEditedText] = useState('');
  const [confidence, setConfidence] = useState(null);
  const [showRawDebug, setShowRawDebug] = useState(false);
  const [copied, setCopied] = useState(false);

  const [validationResults, setValidationResults] = useState(EMPTY_RESULTS);
  const [hasExtracted, setHasExtracted] = useState(false);
  const [includeInvalidOnSave, setIncludeInvalidOnSave] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSummary, setSaveSummary] = useState(null);

  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const runExtraction = (text) => {
    const parsed = extractAndValidateNumbers(text);
    setValidationResults(parsed);
    setHasExtracted(true);
    setSaveSummary(null);
  };

  const handleSelectFile = (file) => {
    if (!file.type || !file.type.startsWith('image/')) {
      setError('Please choose a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    setError('');
    setSelectedFile(file);
    setRawText('');
    setEditedText('');
    setConfidence(null);
    setOcrProgress({ progress: 0, status: '' });
    setValidationResults(EMPTY_RESULTS);
    setHasExtracted(false);
  };

  const handleRemoveImage = () => {
    abortControllerRef.current?.abort();
    setSelectedFile(null);
    setRawText('');
    setEditedText('');
    setConfidence(null);
    setError('');
    setIsProcessing(false);
    setOcrProgress({ progress: 0, status: '' });
    setValidationResults(EMPTY_RESULTS);
    setHasExtracted(false);
  };

  const handleCancelOcr = () => {
    abortControllerRef.current?.abort();
    setIsProcessing(false);
    setOcrProgress({ progress: 0, status: 'Cancelled' });
  };

  const handleProcessOcr = async () => {
    if (!selectedFile || isProcessing) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setError('');
    setIsProcessing(true);
    setOcrProgress({ progress: 5, status: 'Starting OCR...' });

    try {
      const result = await extractTextFromImage(selectedFile, {
        preprocess,
        signal: controller.signal,
        onProgress: (info) => setOcrProgress(info),
      });

      setRawText(result.text);
      setEditedText(result.text);
      setConfidence(result.confidence);

      if (!result.text) {
        setError('No readable text was detected in this image. Try a clearer, well-lit photo.');
        setValidationResults(EMPTY_RESULTS);
        setHasExtracted(false);
      } else {
        runExtraction(result.text);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setError(err?.message || 'Failed to process image with OCR.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyText = async () => {
    if (!editedText) return;
    try {
      await navigator.clipboard.writeText(editedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Unable to copy text to clipboard in this browser.');
    }
  };

  const getAllEntries = (results) => [
    ...results.valid,
    ...results.invalid,
    ...results.duplicates,
  ];

  const handleToggleApprove = (id) => {
    setValidationResults((prev) => ({
      ...prev,
      valid: prev.valid.map((item) =>
        item.id === id ? { ...item, approved: !item.approved } : item
      ),
    }));
  };

  const handleApproveAll = (approved) => {
    setValidationResults((prev) => ({
      ...prev,
      valid: prev.valid.map((item) => ({ ...item, approved })),
    }));
  };

  const handleEditEntry = (id, updatedValue) => {
    setValidationResults((prev) => {
      const updatedList = getAllEntries(prev).map((item) =>
        item.id === id
          ? { ...item, number: updatedValue, original: item.original || updatedValue }
          : item
      );
      return recategorizeEntries(updatedList);
    });
  };

  const handleDeleteEntry = (id) => {
    setValidationResults((prev) => {
      const remaining = getAllEntries(prev).filter((item) => item.id !== id);
      return recategorizeEntries(remaining);
    });
  };

  const handleClearCategory = (category) => {
    setValidationResults((prev) => {
      const remaining = getAllEntries(prev).filter((item) => {
        if (category === 'invalid') return item.status !== 'invalid';
        if (category === 'duplicates') return item.status !== 'duplicate';
        return true;
      });
      return recategorizeEntries(remaining);
    });
  };

  const handleAddManualNumber = (rawNumber) => {
    setValidationResults((prev) => {
      const newEntry = {
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        original: rawNumber.trim(),
        number: rawNumber.trim(),
        approved: true,
      };
      return recategorizeEntries([...getAllEntries(prev), newEntry]);
    });
    setHasExtracted(true);
    setSaveSummary(null);
  };

  const handleSaveToContacts = async () => {
    if (isSaving) return;
    setError('');
    setIsSaving(true);
    try {
      const summary = await saveScannedBatch({
        valid: validationResults.valid,
        invalid: validationResults.invalid,
        includeInvalid: includeInvalidOnSave,
        rawText: editedText,
      });
      setSaveSummary(summary);
    } catch (err) {
      setError(err?.message || 'Failed to save contacts to IndexedDB.');
    } finally {
      setIsSaving(false);
    }
  };

  const lineCount = editedText
    ? editedText.split(/\r?\n/).filter((l) => l.trim()).length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          <ScanText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          Scan Contacts
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Capture or upload an image, extract text with OCR, and validate Indian mobile numbers before adding them to your queue.
        </p>
      </div>

      <ImageUploader
        imageUrl={previewUrl}
        fileInfo={selectedFile ? { name: selectedFile.name, size: selectedFile.size } : null}
        isProcessing={isProcessing}
        preprocess={preprocess}
        onTogglePreprocess={setPreprocess}
        onSelectFile={handleSelectFile}
        onRemoveImage={handleRemoveImage}
        onProcessOcr={handleProcessOcr}
        error={error}
      />

      {/* Live OCR Progress */}
      {isProcessing && (
        <section className="rounded-2xl border border-blue-200 bg-white p-4 shadow-xs sm:p-5 dark:border-blue-900/60 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-4">
            <ProgressIndicator
              label={ocrProgress.status || 'Running OCR...'}
              value={ocrProgress.progress}
            />
            <button
              type="button"
              onClick={handleCancelOcr}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <XCircle className="h-4 w-4 text-rose-500" />
              Cancel
            </button>
          </div>
        </section>
      )}

      {/* Extracted Text Debug & Manual Correction Panel */}
      {!isProcessing && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  OCR Text &amp; Manual Correction
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Fix OCR typos or paste a list of numbers directly, then extract &amp; validate.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {confidence !== null && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Confidence: {confidence}%
                </span>
              )}
              {lineCount > 0 && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {lineCount} {lineCount === 1 ? 'line' : 'lines'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setShowRawDebug(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  !showRawDebug
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Manual Correction Editor
              </button>
              <button
                type="button"
                onClick={() => setShowRawDebug(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  showRawDebug
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Raw OCR Debug
              </button>
            </div>

            <div className="flex items-center gap-2">
              {rawText && editedText !== rawText && (
                <button
                  type="button"
                  onClick={() => setEditedText(rawText)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}

              {editedText && (
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {showRawDebug ? (
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {rawText || 'No raw OCR output yet. Process an image above or type/paste text in the editor.'}
            </pre>
          ) : (
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              rows={6}
              spellCheck={false}
              aria-label="Editable OCR extracted text"
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 font-mono text-sm leading-relaxed text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              placeholder="OCR text appears here after scanning, or paste customer numbers here to validate..."
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Handles spaces, hyphens, and optional <code>+91</code> / <code>91</code> prefixes while checking <code>/^[6-9]\d{'{9}'}$/</code>.
            </p>
            <button
              type="button"
              disabled={!editedText.trim()}
              onClick={() => runExtraction(editedText)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Filter className="h-4 w-4" />
              Extract &amp; Validate Numbers
            </button>
          </div>
        </section>
      )}

      {/* Categorized Validation Results */}
      {hasExtracted && (
        <>
          <NumberValidationPanel
            results={validationResults}
            onToggleApprove={handleToggleApprove}
            onApproveAll={handleApproveAll}
            onEditEntry={handleEditEntry}
            onDeleteEntry={handleDeleteEntry}
            onClearCategory={handleClearCategory}
            onAddManualNumber={handleAddManualNumber}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Save to Local Contact List
                </h3>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={includeInvalidOnSave}
                    onChange={(e) => setIncludeInvalidOnSave(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Include invalid numbers for manual review later (never dialed)
                </label>
              </div>

              <button
                type="button"
                disabled={
                  isSaving ||
                  (validationResults.valid.length === 0 &&
                    (!includeInvalidOnSave || validationResults.invalid.length === 0))
                }
                onClick={handleSaveToContacts}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isSaving ? 'Saving to Device...' : 'Save Contacts to Queue'}
              </button>
            </div>

            {saveSummary && (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-900/60 dark:bg-emerald-950/60">
                <div className="flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Saved <strong>{saveSummary.savedValid}</strong> valid and{' '}
                    <strong>{saveSummary.savedInvalid}</strong> invalid contact(s) locally
                    {saveSummary.skippedExisting > 0
                      ? ` (${saveSummary.skippedExisting} already in your list were skipped)`
                      : ''}
                    .
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to="/contacts"
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-xs hover:bg-emerald-100 dark:bg-slate-900 dark:text-emerald-300"
                  >
                    Open Contact List
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
