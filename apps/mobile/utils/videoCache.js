import * as FileSystem from 'expo-file-system/legacy';

// v2: versioned dir abandons any partial files poisoned by the pre-atomic cache.
const CACHE_DIR = FileSystem.cacheDirectory + 'fitflow-videos-v2/';

// Key by a hash of the full URL — two different URLs sharing a basename must
// never collide, and changing an exercise's URL must bust its old cache entry.
function cacheKey(url) {
  let h = 5381;
  for (let i = 0; i < url.length; i++) h = ((h << 5) + h + url.charCodeAt(i)) >>> 0;
  // Sanitize the basename: %20 etc. in a file:// path can be double-decoded on iOS.
  const name = (url.split('/').pop() || 'video.mp4').replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${h.toString(36)}-${name}`;
}

// One download per URL at a time — reopening the modal mid-download must join
// the in-flight request, not start a second writer on the same .part file.
const inflight = new Map();

export function getCachedVideoUri(url) {
  if (!inflight.has(url)) {
    inflight.set(url, fetchVideo(url).finally(() => inflight.delete(url)));
  }
  return inflight.get(url);
}

async function fetchVideo(url) {
  const localPath = CACHE_DIR + cacheKey(url);
  // Files only reach localPath via the verified move below, so a hit is trustworthy.
  // A force-quit mid-download leaves a .part file, which is never served.
  const tmpPath = localPath + '.part';

  const dir = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!dir.exists) {
    await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  }

  const file = await FileSystem.getInfoAsync(localPath);
  if (file.exists && file.size > 0) return localPath;

  try {
    const { status, headers } = await FileSystem.downloadAsync(url, tmpPath);
    if (status !== 200) throw new Error(`video download failed: HTTP ${status}`);

    const expected = parseInt(headers?.['Content-Length'] ?? headers?.['content-length'] ?? '0', 10);
    const downloaded = await FileSystem.getInfoAsync(tmpPath);
    if (!downloaded.exists || downloaded.size === 0) throw new Error('empty download');
    if (expected > 0 && downloaded.size !== expected) {
      throw new Error(`incomplete download: ${downloaded.size}/${expected} bytes`);
    }

    await FileSystem.moveAsync({ from: tmpPath, to: localPath });
    return localPath;
  } catch (e) {
    await FileSystem.deleteAsync(tmpPath, { idempotent: true }).catch(() => {});
    throw e;
  }
}
