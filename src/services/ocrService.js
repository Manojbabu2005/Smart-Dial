import { createWorker } from 'tesseract.js';

const MAX_DIMENSION = 2000;

/**
 * Formats Tesseract internal status strings into user-friendly labels.
 */
function formatStatus(status) {
  switch (status) {
    case 'loading tesseract core':
      return 'Loading OCR engine...';
    case 'initializing tesseract':
      return 'Initializing OCR...';
    case 'loading language traineddata':
      return 'Loading English language data...';
    case 'initializing api':
      return 'Preparing scanner...';
    case 'recognizing text':
      return 'Extracting text from image...';
    default:
      return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Processing...';
  }
}

/**
 * Loads an image Blob/File into an HTMLImageElement, scales it safely,
 * and applies grayscale + contrast enhancement to improve OCR accuracy
 * on photographed sheets and screenshots.
 */
async function preprocessImageForOcr(imageFile) {
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    return imageFile;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(imageFile);
    let { width, height } = bitmap;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return imageFile;

    ctx.drawImage(bitmap, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Convert to grayscale and boost contrast slightly for sharper digits
    const contrastFactor = 1.25;
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const enhanced = Math.min(255, Math.max(0, (gray - 128) * contrastFactor + 128));
      data[i] = enhanced;
      data[i + 1] = enhanced;
      data[i + 2] = enhanced;
    }

    ctx.putImageData(imgData, 0, 0);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    return blob || imageFile;
  } catch {
    return imageFile;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      bitmap.close();
    }
  }
}

/**
 * Extracts text from an image File/Blob/URL using Tesseract.js.
 *
 * @param {File|Blob|string} imageSource
 * @param {object} [options]
 * @param {(info: { progress: number, status: string }) => void} [options.onProgress]
 * @param {boolean} [options.preprocess=true]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{ text: string, confidence: number, lines: string[] }>}
 */
export async function extractTextFromImage(imageSource, options = {}) {
  const { onProgress, preprocess = true, signal } = options;

  if (!imageSource) {
    throw new Error('No image was provided for OCR processing.');
  }

  if (signal?.aborted) {
    throw new DOMException('OCR processing was cancelled.', 'AbortError');
  }

  let worker = null;
  let aborted = false;

  const handleAbort = async () => {
    aborted = true;
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // Ignore termination errors on cancel
      }
    }
  };

  if (signal) {
    signal.addEventListener('abort', handleAbort, { once: true });
  }

  try {
    onProgress?.({ progress: 5, status: 'Preparing image...' });
    const processedSource =
      preprocess && imageSource instanceof Blob
        ? await preprocessImageForOcr(imageSource)
        : imageSource;

    if (aborted || signal?.aborted) {
      throw new DOMException('OCR processing was cancelled.', 'AbortError');
    }

    worker = await createWorker('eng', 1, {
      logger: (message) => {
        if (aborted) return;
        const rawProgress = typeof message.progress === 'number' ? message.progress : 0;
        const pct = Math.max(5, Math.min(99, Math.round(rawProgress * 100)));
        onProgress?.({
          progress: message.status === 'recognizing text' ? pct : Math.min(40, pct),
          status: formatStatus(message.status),
        });
      },
    });

    if (aborted || signal?.aborted) {
      throw new DOMException('OCR processing was cancelled.', 'AbortError');
    }

    await worker.setParameters({
      preserve_interword_spaces: '1',
    });

    const result = await worker.recognize(processedSource);

    if (aborted || signal?.aborted) {
      throw new DOMException('OCR processing was cancelled.', 'AbortError');
    }

    const text = (result?.data?.text || '').trim();
    const confidence = Math.round(result?.data?.confidence || 0);
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    onProgress?.({ progress: 100, status: 'OCR complete' });

    return { text, confidence, lines };
  } catch (error) {
    if (aborted || error?.name === 'AbortError') {
      throw new DOMException('OCR processing was cancelled.', 'AbortError');
    }
    throw new Error(error?.message || 'Failed to extract text from image.');
  } finally {
    if (signal) {
      signal.removeEventListener('abort', handleAbort);
    }
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}
