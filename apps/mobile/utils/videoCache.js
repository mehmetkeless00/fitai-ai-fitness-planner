import * as FileSystem from 'expo-file-system/legacy';

const CACHE_DIR = FileSystem.cacheDirectory + 'fitflow-videos/';

function cacheKey(url) {
  return url.split('/').pop();
}

export async function getCachedVideoUri(url) {
  const filename = cacheKey(url);
  const localPath = CACHE_DIR + filename;

  const dir = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!dir.exists) {
    await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  }

  const file = await FileSystem.getInfoAsync(localPath);
  if (file.exists) return localPath;

  const { uri } = await FileSystem.downloadAsync(url, localPath);
  return uri;
}
