// 测试用浏览器 API mock —— 在 Node.js 中模拟 localStorage / crypto / document
// 供所有测试文件 import 使用

export function createMockLocalStorage() {
  let store = {};
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    },
    get length() {
      return Object.keys(store).length;
    },
    key(index) {
      const keys = Object.keys(store);
      return keys[index] || null;
    },
    _dump() {
      return { ...store };
    }
  };
}

export function setupMockBrowser() {
  // localStorage
  if (!globalThis.localStorage) {
    globalThis.localStorage = createMockLocalStorage();
  }
  // crypto.randomUUID
  if (!globalThis.crypto) {
    globalThis.crypto = {};
  }
  if (!globalThis.crypto.randomUUID) {
    let counter = 0;
    globalThis.crypto.randomUUID = function () {
      counter++;
      const hex = '0123456789abcdef';
      let uuid = '';
      for (let i = 0; i < 32; i++) {
        if (i === 8 || i === 12 || i === 16 || i === 20) uuid += '-';
        if (i === 12) {
          uuid += '4';
        } else if (i === 16) {
          uuid += hex[(Math.random() * 4) | 8];
        } else {
          uuid += hex[(Math.random() * 16) | 0];
        }
      }
      return uuid + '-' + counter;
    };
  }
  // alert mock
  if (!globalThis.alert) {
    globalThis.alert = function (msg) { /* no-op */ };
  }
}

export function resetMockBrowser() {
  globalThis.localStorage.clear();
}
