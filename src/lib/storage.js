/**
 * Penyimpanan progres belajar yang aman: semua akses localStorage dibungkus
 * try/catch agar tetap berjalan saat penyimpanan diblokir atau penuh.
 */

export const STORAGE_KEY = 'calculus-lab.progress.v1';

/** @returns {{ completed: number[], quiz: Record<string, number> }} */
export function emptyProgress() {
  return { completed: [], quiz: {} };
}

/**
 * @param {unknown} raw
 * @returns {{ completed: number[], quiz: Record<string, number> }}
 */
export function sanitizeProgress(raw) {
  const base = emptyProgress();
  if (!raw || typeof raw !== 'object') return base;
  const source = /** @type {{ completed?: unknown, quiz?: unknown }} */ (raw);

  if (Array.isArray(source.completed)) {
    const seen = new Set();
    for (const item of source.completed) {
      const id = Number(item);
      if (Number.isInteger(id) && id >= 0 && id <= 9 && !seen.has(id)) {
        seen.add(id);
        base.completed.push(id);
      }
    }
    base.completed.sort((a, b) => a - b);
  }

  if (source.quiz && typeof source.quiz === 'object' && !Array.isArray(source.quiz)) {
    for (const [key, value] of Object.entries(source.quiz)) {
      const answer = Number(value);
      if (typeof key === 'string' && key.length > 0 && Number.isInteger(answer) && answer >= 0 && answer <= 20) {
        base.quiz[key] = answer;
      }
    }
  }

  return base;
}

/** @returns {{ completed: number[], quiz: Record<string, number> }} */
export function loadProgress() {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return emptyProgress();
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress();
  }
}

/**
 * @param {{ completed: number[], quiz: Record<string, number> }} progress
 * @returns {boolean}
 */
export function saveProgress(progress) {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeProgress(progress)));
    return true;
  } catch {
    return false;
  }
}

/** @returns {boolean} */
export function clearProgress() {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return false;
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
