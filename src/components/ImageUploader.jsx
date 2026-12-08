import { useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  RefreshCw,
  ScanSearch,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Mobile-first image capture (rear camera) and file upload component with preview.
 */
export default function ImageUploader({
  imageUrl,
  fileInfo,
  isProcessing,
  preprocess,
  onTogglePreprocess,
  onSelectFile,
  onRemoveImage,
  onProcessOcr,
  error,
}) {
  const cameraInputRef = useRef(null);
  const uploadInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    // Reset input value so the same image can be re-selected after removal
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      {/* Hidden native inputs: one configured for mobile rear camera, one for general gallery/files */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label="Capture image using rear camera"
        onChange={handleFileChange}
      />
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Upload image from device"
        onChange={handleFileChange}
      />

      {!imageUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
              : 'border-slate-300 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/40'
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
            <ImagePlus className="h-7 w-7" />
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
            Capture or Upload Contact Sheet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Take a clear photo of printed or handwritten numbers, or upload a screenshot from your phone.
          </p>

          <div className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <Camera className="h-5 w-5" />
              Capture Image
            </button>

            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Upload className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              Upload Image
            </button>
          </div>

          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Supports JPG, PNG, WEBP. Images stay on your device.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Image Preview
              </h2>
              {fileInfo && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {fileInfo.name} &middot; {formatBytes(fileInfo.size)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Camera className="h-4 w-4" />
                Retake
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RefreshCw className="h-4 w-4" />
                Upload Another
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={onRemoveImage}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-950"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
            <img
              src={imageUrl}
              alt="Selected contact list preview"
              className="mx-auto max-h-[380px] w-full object-contain"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={preprocess}
                disabled={isProcessing}
                onChange={(e) => onTogglePreprocess(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Enhance contrast for camera photos
              </span>
            </label>

            <button
              type="button"
              disabled={isProcessing}
              onClick={onProcessOcr}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ScanSearch className="h-5 w-5" />
              {isProcessing ? 'Scanning Image...' : 'Process Image with OCR'}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
        >
          {error}
        </div>
      )}
    </section>
  );
}
