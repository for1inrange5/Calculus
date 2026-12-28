import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { CHAPTERS } from './chapters.js';
import { BRIDGE_ROWS, VIRTMECH_LAB_URL } from './bridge.js';
import { texFallbackHtml } from './texFallback.js';

/** Mengumpulkan semua potongan TeX dari sebuah string bergaya RichText. */
function inlineTexList(text) {
  if (typeof text !== 'string') return [];
  const result = [];
  const regex = /\$([^$]+)\$/g;
  let match;
  while ((match = regex.exec(text)) !== null) result.push(match[1]);
  return result;
}

function assertRichText(text, context) {
  if (typeof text !== 'string') return 0;
  const dollars = (text.match(/\$/g) || []).length;
  expect(dollars % 2, `tanda $ tidak berpasangan di ${context}: ${text}`).toBe(0);
  const items = inlineTexList(text);
  for (const tex of items) assertTex(tex, context);
  return items.length;
}

let checkedTex = 0;
function assertTex(tex, context) {
  expect(typeof tex).toBe('string');
  expect(() => {
    katex.renderToString(tex, { throwOnError: true, strict: 'ignore', displayMode: false });
  }, `KaTeX gagal di ${context}: ${tex}`).not.toThrow();
  checkedTex += 1;
}

describe('konten kurikulum', () => {
  it('memiliki 10 bab berurutan (0–9) dengan judul dan ringkasan', () => {
    expect(CHAPTERS).toHaveLength(10);
    CHAPTERS.forEach((chapter, index) => {
      expect(chapter.id).toBe(index);
      expect(chapter.title.length).toBeGreaterThan(3);
      expect(chapter.shortTitle.length).toBeGreaterThan(3);
      expect(chapter.summary.length).toBeGreaterThan(10);
      expect(Array.isArray(chapter.blocks)).toBe(true);
      expect(chapter.blocks.length).toBeGreaterThan(3);
    });
  });

  it('setiap bab inti 2–7 memiliki 1–2 soal prediksi dengan jawaban valid', () => {
    for (const chapter of CHAPTERS) {
      if (chapter.id >= 2 && chapter.id <= 7) {
        expect(chapter.quiz.length, `Bab ${chapter.id}`).toBeGreaterThanOrEqual(1);
        expect(chapter.quiz.length, `Bab ${chapter.id}`).toBeLessThanOrEqual(2);
      }
    }
    const ids = new Set();
    for (const chapter of CHAPTERS) {
      for (const question of chapter.quiz) {
        expect(ids.has(question.id), `id kuis ganda: ${question.id}`).toBe(false);
        ids.add(question.id);
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
        expect(question.explanation.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('semua notasi matematika di bab dan tabel jembatan dirender KaTeX tanpa error', () => {
    checkedTex = 0;
    for (const chapter of CHAPTERS) {
      assertRichText(chapter.title, `bab ${chapter.id} judul`);
      assertRichText(chapter.summary, `bab ${chapter.id} ringkasan`);
      chapter.blocks.forEach((block, index) => {
        const context = `bab ${chapter.id} blok ${index} (${block.type})`;
        if (block.tex) assertTex(block.tex, context);
        if (block.text) assertRichText(block.text, context);
        if (block.caption) assertRichText(block.caption, context);
        if (block.problem) assertRichText(block.problem, context);
        if (block.result) assertRichText(block.result, context);
        if (block.label) assertRichText(block.label, context);
        if (block.title) assertRichText(block.title, context);
        for (const item of block.items || []) {
          if (typeof item === 'string') assertRichText(item, context);
          else {
            assertRichText(item.title, context);
            assertRichText(item.text, context);
          }
        }
        for (const header of block.headers || []) assertRichText(header, context);
        for (const row of block.rows || []) {
          for (const cell of row) assertRichText(cell, context);
        }
        for (const step of block.steps || []) assertRichText(step, context);
      });
      for (const question of chapter.quiz) {
        assertRichText(question.prompt, question.id);
        for (const option of question.options) assertRichText(option, question.id);
        for (const line of question.explanation) assertRichText(line, question.id);
      }
    }
    for (const row of BRIDGE_ROWS) {
      for (const formula of row.formulas) assertTex(formula, `bridge ${row.no}`);
      assertRichText(row.calculus, `bridge ${row.no}`);
      assertRichText(row.meaning, `bridge ${row.no}`);
    }
    expect(checkedTex).toBeGreaterThan(150);
  });

  it('setiap tombol "Coba di grafik" menunjuk ke mode laboratorium yang valid', () => {
    let ctaCount = 0;
    for (const chapter of CHAPTERS) {
      for (const block of chapter.blocks) {
        if (block.type === 'labCta') {
          ctaCount += 1;
          expect(['derivative', 'integral']).toContain(block.preset.mode);
        }
        if (block.type === 'actions') {
          for (const item of block.items) {
            if (item.preset) expect(['derivative', 'integral']).toContain(item.preset.mode);
          }
        }
      }
    }
    expect(ctaCount).toBeGreaterThanOrEqual(8);
  });

  it('Bab 9 memuat tabel jembatan keenam skenario dan tautan keluar VirtMech-Lab', () => {
    expect(BRIDGE_ROWS.map((row) => row.no)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(BRIDGE_ROWS.map((row) => row.scenario)).toEqual([
      'Tangki statis',
      'Pipa rem hidrolik',
      'Piston bergerak',
      'Jet & elbow',
      'Roket (Moving CV)',
      'Pompa & silinder hidrolik',
    ]);
    expect(VIRTMECH_LAB_URL).toBe('https://for1inrange5.github.io/VirtMech-Lab/');

    const chapter9 = CHAPTERS[9];
    expect(chapter9.blocks.some((block) => block.type === 'bridge')).toBe(true);
    const actions = chapter9.blocks.find((block) => block.type === 'actions');
    const external = actions.items.find((item) => item.external);
    expect(external.href).toBe(VIRTMECH_LAB_URL);
    expect(external.target).toBeUndefined();
    const text = JSON.stringify(chapter9);
    expect(text).toContain(VIRTMECH_LAB_URL);
  });

  it('fallback TeX menghasilkan HTML aman dan tidak memakai kelas katex-error', () => {
    const known = texFallbackHtml('\\frac{\\Delta m}{\\Delta t}', true);
    expect(known).toContain('tf-frac');
    expect(known).toContain('tf-display');
    expect(known).not.toContain('katex-error');
    const unknown = texFallbackHtml('<script>alert(1)</script>');
    expect(unknown).toContain('&lt;script&gt;');
    expect(unknown).not.toContain('<script>');
    expect(unknown).not.toContain('katex-error');
  });
});
