// 記住使用者選的資料夾
function idb(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('threads-flow', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const request = action(open.result.transaction('kv', mode).objectStore('kv'));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    };
  });
}
const loadDir = () => idb('readonly', s => s.get('dir'));
const saveDir = dir => idb('readwrite', s => s.put(dir, 'dir'));
