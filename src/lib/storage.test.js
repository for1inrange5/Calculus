import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  STORAGE_KEY,
  clearProgress,
  emptyProgress,
  loadProgress,
  sanitizeProgress,
  saveProgress,
} from './storage.js';

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('storage progres belajar', () => {
  it('sanitizeProgress membersihkan data rusak/duplikat', () => {
    expect(sanitizeProgress(null)).toEqual(emptyProgress());
    expect(sanitizeProgress('rusak')).toEqual(emptyProgress());
    expect(
      sanitizeProgress({
        completed: [3, 3, -1, 10, 2, '5', 'x', 2.5],
        quiz: { b2q1: 1, b2q2: '2', jelek: -1, lain: 'x', besar: 99 },
      }),
    ).toEqual({
      completed: [2, 3, 5],
      quiz: { b2q1: 1, b2q2: 2 },
    });
  });

  it('saveProgress → loadProgress bertahan dan clearProgress menghapus', () => {
    vi.stubGlobal('localStorage', makeMemoryStorage());
    expect(loadProgress()).toEqual(emptyProgress());

    const progress = { completed: [0, 4, 4, 9], quiz: { b4q1: 1, b9q2: 0 } };
    expect(saveProgress(progress)).toBe(true);
    expect(loadProgress()).toEqual({ completed: [0, 4, 9], quiz: { b4q1: 1, b9q2: 0 } });

    expect(clearProgress()).toBe(true);
    expect(loadProgress()).toEqual(emptyProgress());
  });

  it('aman bila localStorage melempar error', () => {
    vi.stubGlobal('localStorage', {
      getItem() {
        throw new Error('diblokir');
      },
      setItem() {
        throw new Error('penuh');
      },
      removeItem() {
        throw new Error('diblokir');
      },
    });
    expect(loadProgress()).toEqual(emptyProgress());
    expect(saveProgress({ completed: [1], quiz: {} })).toBe(false);
    expect(clearProgress()).toBe(false);
  });

  it('JSON rusak di localStorage tidak membuat aplikasi gagal', () => {
    const storage = makeMemoryStorage();
    storage.setItem(STORAGE_KEY, '{bukan json');
    vi.stubGlobal('localStorage', storage);
    expect(loadProgress()).toEqual(emptyProgress());
  });
});
