export interface TextSegment {
  text: string;
  latin: boolean;
}

// A Latin run starts and ends with a letter or digit; spaces and light punctuation may sit between.
const LATIN_RUN = /[A-Za-z0-9](?:[A-Za-z0-9 .,:&'/+-]*[A-Za-z0-9])?/g;

/** Splits text into Latin and non-Latin segments so Latin parts can be bidi-isolated inside Arabic. */
export function splitLatinRuns(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const match of text.matchAll(LATIN_RUN)) {
    const start = match.index ?? 0;
    if (start > cursor) segments.push({ text: text.slice(cursor, start), latin: false });
    segments.push({ text: match[0], latin: true });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), latin: false });
  return segments;
}
