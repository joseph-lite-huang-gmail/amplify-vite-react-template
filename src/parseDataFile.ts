import type { AppData } from './types';

/**
 * Reads a gzipped JSON `.dat` file, decompresses it in the browser using the
 * native DecompressionStream API, parses the JSON, and returns typed AppData.
 */
export async function parseDataFile(file: File): Promise<AppData> {
  // Decompress via browser-native DecompressionStream
  const decompressedText = await decompressGzip(file);

  let parsed: unknown;
  try {
    parsed = JSON.parse(decompressedText);
  } catch {
    throw new Error('Failed to parse JSON: the file may be corrupt or not a valid JSON export.');
  }

  if (!isAppData(parsed)) {
    throw new Error('Unexpected data shape: expected { Packs: [...], Rules: [...] }.');
  }

  return parsed;
}

async function decompressGzip(file: File): Promise<string> {
  let stream: ReadableStream<Uint8Array>;
  try {
    const ds = new DecompressionStream('gzip');
    stream = file.stream().pipeThrough(ds);
  } catch {
    throw new Error('Decompression failed: browser may not support DecompressionStream, or the file is not gzip-compressed.');
  }

  const chunks: Uint8Array[] = [];
  const reader = stream.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
  } catch {
    throw new Error('Decompression failed: the file may not be a valid gzip archive.');
  } finally {
    reader.releaseLock();
  }

  // Concatenate chunks and decode as UTF-8
  const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.length;
  }

  return new TextDecoder('utf-8').decode(combined);
}

function isAppData(value: unknown): value is AppData {
  return (
    typeof value === 'object' &&
    value !== null &&
    'Packs' in value &&
    'Rules' in value &&
    Array.isArray((value as Record<string, unknown>).Packs) &&
    Array.isArray((value as Record<string, unknown>).Rules)
  );
}
