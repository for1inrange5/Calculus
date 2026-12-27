import Tex from './Tex.jsx';

const TOKEN_PATTERN = '(\\$[^$]+\\$|\\*\\*[^*]+\\*\\*|\\[[^\\]]+\\]\\([^)]+\\))';

/**
 * @param {string} source
 * @param {string} prefix
 * @returns {Array<string | JSX.Element>}
 */
function renderInline(source, prefix) {
  // Regex lokal per pemanggilan: aman untuk rekursi (teks tebal di dalam teks tebal).
  const tokenRe = new RegExp(TOKEN_PATTERN, 'g');
  /** @type {Array<string | JSX.Element>} */
  const nodes = [];
  let lastIndex = 0;
  let match;
  let counter = 0;

  while ((match = tokenRe.exec(source)) !== null) {
    if (match.index > lastIndex) nodes.push(source.slice(lastIndex, match.index));
    const token = match[0];
    const key = `${prefix}-${counter}`;
    counter += 1;

    if (token.startsWith('$')) {
      nodes.push(<Tex key={key} tex={token.slice(1, -1)} />);
    } else if (token.startsWith('**')) {
      const inner = renderInline(token.slice(2, -2), key);
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {inner}
        </strong>,
      );
    } else {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const href = linkMatch[2];
        const external = /^https?:\/\//i.test(href);
        nodes.push(
          <a
            key={key}
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="font-medium text-accent underline decoration-accent/40 underline-offset-2 transition-colors duration-150 hover:decoration-accent"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < source.length) nodes.push(source.slice(lastIndex));
  return nodes;
}

/**
 * Teks dengan markup ringan: $...$ untuk matematika inline, **tebal**, dan [tautan](url).
 * @param {{ text?: string, className?: string }} props
 */
export default function RichText({ text, className }) {
  const nodes = renderInline(String(text ?? ''), 'rt');
  if (className) return <span className={className}>{nodes}</span>;
  return <>{nodes}</>;
}
