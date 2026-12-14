const memory = new Map();

function available() {
  try {
    const k = '__ja_test__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

const hasStorage = available();

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = hasStorage ? localStorage.getItem(key) : memory.get(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('[storage] Could not read', key, err);
      return fallback;
    }
  },
  set(key, value) {
    try {
      const raw = JSON.stringify(value);
      if (hasStorage) localStorage.setItem(key, raw);
      else memory.set(key, raw);
      return true;
    } catch (err) {
      console.warn('[storage] Could not save', key, err);
      return false;
    }
  },
  remove(key) {
    try {
      if (hasStorage) localStorage.removeItem(key);
      else memory.delete(key);
    } catch (err) {
      console.warn('[storage] Could not remove', key, err);
    }
  },
  session(key, value) {
    try {
      if (value === undefined) {
        const raw = sessionStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      }
      sessionStorage.setItem(key, JSON.stringify(value));
      return value;
    } catch {
      return null;
    }
  },
  clearAll() {
    try {
      localStorage.clear();
    } catch {
      /* ignore */
    }
    memory.clear();
  },
  isPersistent: hasStorage,
};
