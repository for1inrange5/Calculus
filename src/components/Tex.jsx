import { useMemo } from 'react';
import katex from 'katex';
import { texFallbackHtml } from '../data/texFallback.js';

/**
 * Merender TeX memakai KaTeX renderToString. Jika KaTeX melempar error,
 * komponen beralih ke tabel fallback HTML/CSS (tanpa kelas .katex-error).
 * @param {{ tex: string, display?: boolean, className?: string }} props
 */
export default function Tex({ tex, display = false, className = '' }) {
  const result = useMemo(() => {
    const source = String(tex ?? '');
    try {
      const html = katex.renderToString(source, {
        displayMode: display,
        throwOnError: true,
        strict: 'ignore',
        trust: false,
        output: 'htmlAndMathml',
      });
      return { ok: true, html };
    } catch {
      return { ok: false, html: texFallbackHtml(source, display) };
    }
  }, [tex, display]);

  const wrapperClass = [
    display ? 'tex-display' : 'tex-inline',
    result.ok ? '' : 'tex-fallback',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (display) {
    return (
      <div
        className={wrapperClass}
        data-tex-fallback={result.ok ? undefined : 'true'}
        dangerouslySetInnerHTML={{ __html: result.html }}
      />
    );
  }

  return (
    <span
      className={wrapperClass}
      data-tex-fallback={result.ok ? undefined : 'true'}
      dangerouslySetInnerHTML={{ __html: result.html }}
    />
  );
}
