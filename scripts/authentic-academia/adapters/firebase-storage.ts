/* eslint-disable @typescript-eslint/no-explicit-any */
/* Build-time in-memory replacement for firebase/storage (zero network). */
const objectUrls = new Map<string, string>();

export function getStorage() {
  return { name: '[DEMO_STORAGE]' };
}

export function ref(_storage: any, path: string) {
  return { fullPath: path, name: path.split('/').pop() || 'file' };
}

async function storeBlob(storageRef: any, blob: Blob | Uint8Array): Promise<string> {
  if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const b = blob instanceof Blob ? blob : new Blob([blob]);
    const url = URL.createObjectURL(b);
    objectUrls.set(storageRef.fullPath, url);
    return url;
  }
  return '';
}

export async function uploadBytes(storageRef: any, data: Blob | Uint8Array) {
  const url = await storeBlob(storageRef, data);
  return { ref: storageRef, metadata: { fullPath: storageRef.fullPath }, __url: url };
}

export function uploadBytesResumable(storageRef: any, data: Blob | Uint8Array) {
  const promise = storeBlob(storageRef, data).then(() => ({
    ref: storageRef,
    metadata: { fullPath: storageRef.fullPath },
  }));
  const task: any = {
    snapshot: { ref: storageRef, bytesTransferred: 1, totalBytes: 1 },
    on(_evt: string, onProgress?: (s: any) => void, onError?: (e: any) => void, onComplete?: () => void) {
      promise
        .then(() => {
          onProgress?.({ bytesTransferred: 1, totalBytes: 1, state: 'success' });
          onComplete?.();
        })
        .catch((err) => onError?.(err));
    },
    then: promise.then.bind(promise),
    catch: promise.catch.bind(promise),
  };
  return task;
}

export async function getDownloadURL(storageRef: any): Promise<string> {
  return objectUrls.get(storageRef.fullPath) || '';
}
