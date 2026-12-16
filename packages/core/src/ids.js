// Supabase stores ids in uuid columns, so every id must be a valid UUID.
// Hermes (React Native) has no global crypto, so the fallback is load-bearing on
// mobile; Math.random is fine here — ids need uniqueness, not secrecy.
export function makeUuid() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
