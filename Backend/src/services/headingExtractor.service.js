/**
 * Service: Local Heading Pre-Filter (0 AI Tokens)
 * Scans an entire document (even 100+ page PDFs with no Table of Contents)
 * to extract clean, ordered candidate heading lines before sending a compact
 * outline to Gemini for structured chapter/subtopic extraction.
 */

const STRUCTURAL_KEYWORD_RE =
  /^(?:Unit|Chapter|Module|Part|Section|Lecture|Lesson|Week|Appendix|Topic)(?:\s*[\-:]\s*|\s+)(?:\d{1,3}|[IVXLCDM]{1,5}|[A-Z]\b)/;
const STRUCTURAL_KEYWORD_CI_RE =
  /^(?:UNIT|CHAPTER|MODULE|PART|SECTION|LECTURE|LESSON|WEEK|APPENDIX|TOPIC)(?:\s*[\-:]\s*|\s+)(?:\d{1,3}|[IVXLCDM]{1,5}|[A-Z]\b)/;
const MARKDOWN_HEADING_RE = /^#{1,4}\s+\S/;
const NUMBERED_OUTLINE_RE =
  /^(?:\d{1,2}(?:\.\d{1,2}){1,3}\s+|\d{1,2}[\.\):]\s+)[A-Z][^\n]{2,70}$/;
const CITATION_ATTRIBUTION_RE = /^[\u2014\u2013\-–—]/;
const AUTHOR_YEAR_CITE_RE = /\((?:19|20)\d{2}\)|\b(?:mono|pp\.|vol\.|et al\.|see his|see her|reported by|performed by|conducted in|study was|study is|studies are)\b/i;
const MCQ_OPTION_RE = /^(?:\(?[a-dA-D]\)|[a-dA-D]\.)\s+/;
const META_NOISE_RE =
  /^(page|fig|figure|table|slide|sheet|exhibit|diagram)\s*[\d\.\:\-]/i;
const PAGE_FOOTER_RE = /^(?:--\s*\d+\s*of\s*\d+\s*--|\d+\s*(?:\/|of)\s*\d+)$/i;
const QUESTION_NOISE_RE =
  /\b(which of the following|what is|what are|pick the odd|fill in the|choose the|state whether|true or false|select the correct|answer\s*:|ans\s*:|solution\s*:|sol\s*:|explain why|calculate the|find the|write a program|mark the correct)\b/i;
const ARTIFACT_NOISE_RE =
  /\b(all rights reserved|copyright|©|volume \d+|edition|issn|isbn|courtesy of|https?:\/\/|www\.|\.com\b|\.org\b|\.edu\b)\b/i;
const PROSE_STARTER_RE =
  /^(the|this|these|those|it|they|we|you|for example|e\.g\.|i\.e\.|in the above|if there is|note:|hint:|remember:|step \d+|let us|consider the|therefore|however|thus|hence|moreover|furthermore|because|since|when|while|although)\b/i;
const DANGLING_END_RE =
  /\b(a|an|the|of|in|to|with|and|or|for|is|are|was|were|on|at|by|from|that|which)$/i;
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'of', 'in', 'to', 'for', 'and', 'or', 'on', 'at', 'by', 'with', 'from', 'vs', 'as', 'is',
]);

/**
 * Strip TOC dot leaders and trailing page numbers (e.g. "3.2 Paging ....... 42" -> "3.2 Paging").
 */
export const normalizeCandidateLine = (rawLine) => {
  if (!rawLine || typeof rawLine !== 'string') return '';
  return rawLine
    .replace(/\t+/g, ' ')
    .replace(/[\u2022\u25CF\u25AA\u00B7]/g, ' ')
    .replace(/\.{2,}\s*\d+\s*$/, '') // TOC dot leaders + page number
    .replace(/\s{2,}\d{1,4}\s*$/, '') // Spaces + trailing page number
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Returns true if a normalized line is obvious prose, MCQ, caption, URL, or page chrome.
 */
export const isNoiseHeadingLine = (line) => {
  if (!line || line.length < 3 || line.length > 90) return true;
  if (PAGE_FOOTER_RE.test(line)) return true;
  if (/^\d[\d\s\-\.\,\/]*$/.test(line)) return true;
  if (META_NOISE_RE.test(line)) return true;
  if (ARTIFACT_NOISE_RE.test(line)) return true;
  if (CITATION_ATTRIBUTION_RE.test(line)) return true;
  if (AUTHOR_YEAR_CITE_RE.test(line)) return true;
  if (MCQ_OPTION_RE.test(line)) return true;
  if (QUESTION_NOISE_RE.test(line)) return true;
  if (line.includes('?') || /_{2,}/.test(line) || /\.{3,}/.test(line)) return true;
  if (line.includes('@')) return true;
  // Reject broken hyphenated line-wrap fragments or mid-sentence commas
  if (/\-$/.test(line)) return true;
  // Reject parenthetical news citations like "(PETER KERR, THE NEW YORK TIMES)"
  if (/^\([^)]+\)$/.test(line)) return true;
  // Reject dialogue labels like "C: Ah, the ballet..."
  if (/^[A-Z]:\s+/.test(line) && line.split(/\s+/).length >= 5) return true;
  // Code or equation fragments
  if (/[{};=<>\[\]]/.test(line) && !MARKDOWN_HEADING_RE.test(line)) return true;

  // Reject sentences ending with a period or containing a period followed by another sentence
  if (line.endsWith('.') && line.split(/\s+/).length >= 4) return true;
  if (/\.\s+[A-Z]/.test(line) && !/^\d{1,2}\.\s+[A-Z]/.test(line)) return true;
  if (PROSE_STARTER_RE.test(line) && !STRUCTURAL_KEYWORD_RE.test(line) && !STRUCTURAL_KEYWORD_CI_RE.test(line)) return true;
  if (DANGLING_END_RE.test(line)) return true;

  const words = line.split(/\s+/);
  if (words.length > 13) return true;

  // Must contain at least 3 alphabetic characters
  const alphaCount = (line.match(/[A-Za-z]/g) || []).length;
  if (alphaCount < 3) return true;

  return false;
};

/**
 * Score how likely a normalized line is to be a genuine document heading (0 = skip, 2-5 = candidate).
 */
export const scoreHeadingLine = (line) => {
  if (isNoiseHeadingLine(line)) return 0;

  if (MARKDOWN_HEADING_RE.test(line)) return 5;
  if (STRUCTURAL_KEYWORD_RE.test(line) || STRUCTURAL_KEYWORD_CI_RE.test(line)) {
    // Reject mid-sentence references like "Chapter 5, the percentage of..."
    if (/^(?:chapter|unit|module|part|section)\s+\d+,/i.test(line) && line.split(/\s+/).length > 5) {
      return 0;
    }
    return 5;
  }

  if (NUMBERED_OUTLINE_RE.test(line)) {
    // Filter out lines like "1998 was a landmark year" or prose with lowercase commas
    if (/^(?:19|20)\d{2}\s/.test(line)) return 0;
    // Filter out endnote prose starting with "1. A formal description..." or "15. Another way..."
    const body = line.replace(/^\d{1,2}(?:\.\d{1,2})*[\.\):]?\s+/, '');
    const bodyWords = body.split(/\s+/);
    if (bodyWords.length > 9 || /[,;]/.test(body)) return 0;
    if (PROSE_STARTER_RE.test(body)) return 0;
    if (bodyWords.length >= 4) {
      const capRatio = bodyWords.filter((w) => /^[A-Z]/.test(w)).length / bodyWords.length;
      if (capRatio < 0.45 && !/^\d{1,2}\.\d{1,2}/.test(line)) return 0;
    }
    return 4;
  }

  const words = line.replace(/^[\d\.\-\:\s]+/, '').split(/\s+/).filter(Boolean);
  if (words.length < 1 || words.length > 9) return 0;

  // ALL-CAPS heading (e.g. "DEADLOCK PREVENTION", "QUERY OPTIMIZATION")
  const letters = line.replace(/[^A-Za-z]/g, '');
  if (
    letters.length >= 4 &&
    words.length <= 8 &&
    line === line.toUpperCase() &&
    !/[,\;]/.test(line)
  ) {
    return 3;
  }

  // Short standalone Title-Case heading (e.g. "Virtual Memory Management")
  if (words.length >= 2 && words.length <= 8 && line.length <= 72 && !/[,;]$/.test(line)) {
    const contentWords = words.filter((w) => !STOP_WORDS.has(w.toLowerCase()));
    if (contentWords.length > 0) {
      const capitalized = contentWords.filter((w) => /^[A-Z]/.test(w)).length;
      if (capitalized / contentWords.length >= 0.7 && !/\.$/.test(line)) {
        return 2;
      }
    }
  }

  return 0;
};

/**
 * Extract ordered, deduplicated candidate headings across the ENTIRE raw text.
 * @returns {Array<{ text: string, score: number, index: number, positionRatio: number }>}
 */
export const extractCandidateHeadings = (rawText) => {
  if (!rawText || typeof rawText !== 'string') return [];

  const rawLines = rawText.split(/\r\n|\r|\n/);
  const totalLines = Math.max(1, rawLines.length);
  const seen = new Set();
  const candidates = [];

  for (let i = 0; i < rawLines.length; i++) {
    const normalized = normalizeCandidateLine(rawLines[i]);
    if (!normalized) continue;

    const score = scoreHeadingLine(normalized);
    if (score === 0) continue;

    const dedupeKey = normalized
      .replace(/^#{1,4}\s+/, '')
      .toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    candidates.push({
      text: normalized,
      score,
      index: i,
      positionRatio: Number((i / totalLines).toFixed(3)),
    });
  }

  return candidates;
};

/**
 * Sample items evenly across an array so start, middle, and end of a 100-page PDF are covered.
 */
const sampleEvenly = (items, count) => {
  if (count <= 0 || items.length === 0) return [];
  if (items.length <= count) return items;
  const result = [];
  const step = (items.length - 1) / Math.max(1, count - 1);
  for (let i = 0; i < count; i++) {
    result.push(items[Math.round(i * step)]);
  }
  return result;
};

/**
 * Build a compact, full-document outline snippet for Gemini AI topic extraction.
 * Covers the entire document (not just the first 35,000 chars) while drastically reducing tokens.
 */
export const buildAiHeadingSnippet = (rawText, options = {}) => {
  const maxChars = options.maxChars || 5500;
  const trimmed = (rawText || '').trim();

  if (!trimmed) {
    return {
      snippet: '',
      strategy: 'empty',
      totalInputChars: 0,
      totalCandidates: 0,
      selectedCount: 0,
      compressionRatio: 0,
    };
  }

  // Very short docs can go directly without filtering overhead
  if (trimmed.length <= maxChars) {
    return {
      snippet: trimmed,
      strategy: 'full-short-text',
      totalInputChars: trimmed.length,
      totalCandidates: 0,
      selectedCount: 0,
      compressionRatio: 1,
    };
  }

  const candidates = extractCandidateHeadings(trimmed);

  if (candidates.length >= 3) {
    // Select within character budget: prioritize structural headings (score >= 4) first,
    // then fill remaining budget evenly across the entire document.
    const highPriority = candidates.filter((c) => c.score >= 4);
    const otherPriority = candidates.filter((c) => c.score < 4);

    const picked = [];
    const pickedIndexes = new Set();
    let usedChars = 0;

    const addItem = (item) => {
      if (pickedIndexes.has(item.index)) return false;
      const lineLen = item.text.length + 1;
      if (usedChars + lineLen > maxChars) return false;
      picked.push(item);
      pickedIndexes.add(item.index);
      usedChars += lineLen;
      return true;
    };

    // If even high-priority headings exceed budget, sample them evenly across all pages
    const highAvgLen =
      highPriority.length > 0
        ? highPriority.reduce((sum, c) => sum + c.text.length + 1, 0) / highPriority.length
        : 40;
    const highBudgetCount = Math.max(1, Math.floor(maxChars / Math.max(12, highAvgLen)));
    const selectedHigh =
      highPriority.length > highBudgetCount
        ? sampleEvenly(highPriority, highBudgetCount)
        : highPriority;
    selectedHigh.forEach(addItem);

    // Fill remaining budget with evenly sampled secondary headings (covers non-TOC PDFs)
    const remainingBudget = maxChars - usedChars;
    if (remainingBudget > 60 && otherPriority.length > 0) {
      const otherAvgLen =
        otherPriority.reduce((sum, c) => sum + c.text.length + 1, 0) / otherPriority.length;
      const estCount = Math.max(1, Math.floor(remainingBudget / Math.max(12, otherAvgLen)));
      sampleEvenly(otherPriority, estCount).forEach(addItem);
    }

    // Restore original document reading order
    picked.sort((a, b) => a.index - b.index);
    const snippet = picked.map((p) => p.text).join('\n');

    return {
      snippet,
      strategy: 'headings-prefilter',
      totalInputChars: trimmed.length,
      totalCandidates: candidates.length,
      selectedCount: picked.length,
      compressionRatio: Number((snippet.length / trimmed.length).toFixed(3)),
    };
  }

  // Fallback for prose-heavy documents with almost no detectable headings:
  // sample evenly from start, middle, and end instead of only reading page 1-15.
  const sliceSize = Math.floor(maxChars / 3);
  const midStart = Math.max(0, Math.floor(trimmed.length / 2 - sliceSize / 2));
  const endStart = Math.max(0, trimmed.length - sliceSize);
  const snippet = [
    trimmed.substring(0, sliceSize),
    trimmed.substring(midStart, midStart + sliceSize),
    trimmed.substring(endStart),
  ].join('\n...\n');

  return {
    snippet,
    strategy: 'sampled-fallback',
    totalInputChars: trimmed.length,
    totalCandidates: candidates.length,
    selectedCount: 0,
    compressionRatio: Number((snippet.length / trimmed.length).toFixed(3)),
  };
};

export default {
  normalizeCandidateLine,
  isNoiseHeadingLine,
  scoreHeadingLine,
  extractCandidateHeadings,
  buildAiHeadingSnippet,
};
