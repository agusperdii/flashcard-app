import { Fragment } from 'react';

const COLOR_TAG_CLASSES = {
  blue: 'text-blue-700 font-medium',
  amber: 'text-amber-700 font-medium',
  green: 'text-emerald-700 font-medium',
  red: 'text-rose-700 font-medium',
  muted: 'text-slate-400 text-[0.9em]',
};

const VALID_BRACE_TAGS = new Set([...Object.keys(COLOR_TAG_CLASSES), 'hl']);

function findMatchingBrace(input, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < input.length; i += 1) {
    if (input[i] === '{') {
      depth += 1;
    } else if (input[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

function findNextToken(input, startIndex) {
  let i = startIndex;

  while (i < input.length) {
    const ch = input[i];

    if (ch === '{') {
      const colonIndex = input.indexOf(':', i + 1);
      if (colonIndex > i + 1) {
        const tagName = input.slice(i + 1, colonIndex);
        if (VALID_BRACE_TAGS.has(tagName)) {
          const closeIndex = findMatchingBrace(input, i);
          if (closeIndex > colonIndex) {
            return {
              type: 'tag',
              tag: tagName,
              start: i,
              end: closeIndex + 1,
              content: input.slice(colonIndex + 1, closeIndex),
            };
          }
        }
      }
    }

    if (ch === '*' && input[i + 1] === '*') {
      const closeIndex = input.indexOf('**', i + 2);
      if (closeIndex > i + 2) {
        return {
          type: 'bold',
          start: i,
          end: closeIndex + 2,
          content: input.slice(i + 2, closeIndex),
        };
      }
    }

    if (ch === '_' && input[i + 1] === '_') {
      const closeIndex = input.indexOf('__', i + 2);
      if (closeIndex > i + 2) {
        return {
          type: 'underline',
          start: i,
          end: closeIndex + 2,
          content: input.slice(i + 2, closeIndex),
        };
      }
    }

    if (ch === '*' && input[i + 1] !== '*') {
      let searchFrom = i + 1;
      while (searchFrom < input.length) {
        const closeIndex = input.indexOf('*', searchFrom);
        if (closeIndex === -1) break;
        if (input[closeIndex + 1] === '*') {
          searchFrom = closeIndex + 2;
          continue;
        }
        if (closeIndex > i + 1) {
          return {
            type: 'italic',
            start: i,
            end: closeIndex + 1,
            content: input.slice(i + 1, closeIndex),
          };
        }
        break;
      }
    }

    i += 1;
  }

  return null;
}

function parseInlineNodes(input, keyPrefix = 'rt', depth = 0) {
  if (!input) return [];
  if (depth > 8) return [input];

  const nodes = [];
  let cursor = 0;
  let tokenCounter = 0;

  while (cursor < input.length) {
    const token = findNextToken(input, cursor);
    if (!token) {
      nodes.push(input.slice(cursor));
      break;
    }

    if (token.start > cursor) {
      nodes.push(input.slice(cursor, token.start));
    }

    const key = `${keyPrefix}-${tokenCounter}`;
    tokenCounter += 1;
    const children = parseInlineNodes(token.content, key, depth + 1);

    if (token.type === 'bold') {
      nodes.push(
        <strong key={key} className="font-bold text-slate-950">
          {children}
        </strong>
      );
    } else if (token.type === 'italic') {
      nodes.push(
        <em key={key} className="italic">
          {children}
        </em>
      );
    } else if (token.type === 'underline') {
      nodes.push(
        <span key={key} className="underline decoration-slate-400 underline-offset-4">
          {children}
        </span>
      );
    } else if (token.type === 'tag' && token.tag === 'hl') {
      nodes.push(
        <mark key={key} className="bg-amber-100/80 text-slate-900 px-1 rounded">
          {children}
        </mark>
      );
    } else if (token.type === 'tag' && COLOR_TAG_CLASSES[token.tag]) {
      nodes.push(
        <span key={key} className={COLOR_TAG_CLASSES[token.tag]}>
          {children}
        </span>
      );
    }

    cursor = token.end;
  }

  return nodes;
}

export function stripFormatting(text, depth = 0) {
  if (typeof text !== 'string' || text.length === 0) return '';
  if (depth > 8) return text;

  let result = '';
  let cursor = 0;

  while (cursor < text.length) {
    const token = findNextToken(text, cursor);
    if (!token) {
      result += text.slice(cursor);
      break;
    }

    if (token.start > cursor) {
      result += text.slice(cursor, token.start);
    }

    result += stripFormatting(token.content, depth + 1);
    cursor = token.end;
  }

  return result;
}

export function RichText({ text, className = '' }) {
  if (typeof text !== 'string' || text.length === 0) {
    return null;
  }

  const lines = text.split('\n');

  return (
    <span className={className}>
      {lines.map((line, index) => (
        <Fragment key={`line-${index}`}>
          {parseInlineNodes(line, `l${index}`)}
          {index < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </span>
  );
}
