import { describe, it, expect } from 'vitest';
import {
  normalizeCandidateLine,
  isNoiseHeadingLine,
  scoreHeadingLine,
  extractCandidateHeadings,
  buildAiHeadingSnippet,
} from '../../../src/services/headingExtractor.service.js';

describe('Service: headingExtractor', () => {
  it('strips TOC dot leaders and trailing page numbers', () => {
    expect(normalizeCandidateLine('3.2 Demand Paging ......... 42')).toBe('3.2 Demand Paging');
    expect(normalizeCandidateLine('Chapter 5: Deadlocks     118')).toBe('Chapter 5: Deadlocks');
  });

  it('filters out MCQs, captions, URLs, page footers, and prose', () => {
    expect(isNoiseHeadingLine('Page 14 of 100')).toBe(true);
    expect(isNoiseHeadingLine('-- 12 of 50 --')).toBe(true);
    expect(isNoiseHeadingLine('Figure 2.1: CPU Scheduling Queue')).toBe(true);
    expect(isNoiseHeadingLine('Which of the following prevents deadlock?')).toBe(true);
    expect(isNoiseHeadingLine('a) Mutual Exclusion')).toBe(true);
    expect(isNoiseHeadingLine('https://example.edu/notes')).toBe(true);
    expect(isNoiseHeadingLine('The operating system manages memory efficiently across processes.')).toBe(true);
    expect(isNoiseHeadingLine('—LEONARDO DA VINCI')).toBe(true);
    expect(isNoiseHeadingLine('(PETER KERR, THE NEW YORK TIMES)')).toBe(true);
    expect(isNoiseHeadingLine('2. Sources for the robin information are Lack (1943)')).toBe(true);
    expect(scoreHeadingLine('lecture if he meant to imply that a rival was always')).toBe(0);
    expect(scoreHeadingLine('part, general assent.')).toBe(0);
    expect(scoreHeadingLine('Chapter 5, the percentage of successful sales increases')).toBe(0);
    expect(scoreHeadingLine('15. Another way of gauging the effectiveness of a request')).toBe(0);
  });

  it('prioritizes structural chapters/units over secondary headings', () => {
    expect(scoreHeadingLine('Chapter 1: Introduction to DBMS')).toBe(5);
    expect(scoreHeadingLine('Unit-IV: Query Optimization')).toBe(5);
    expect(scoreHeadingLine('# Relational Algebra')).toBe(5);
    expect(scoreHeadingLine('2.3 Normalization Forms')).toBe(4);
    expect(scoreHeadingLine('TRANSACTION MANAGEMENT')).toBe(3);
    expect(scoreHeadingLine('Concurrency Control Protocols')).toBe(2);
    expect(scoreHeadingLine('1998 was a landmark year for databases')).toBe(0);
  });

  it('captures headings from the end of a long non-TOC PDF and compresses aggressively', () => {
    const filler =
      'The database system processes multiple user transactions concurrently while maintaining strict consistency guarantees across storage blocks and memory buffers.\n';

    const sections = [
      'Chapter 1: Database Fundamentals\n' + filler.repeat(40),
      '1.1 Relational Data Model\n' + filler.repeat(60),
      'Chapter 2: SQL & Querying\n' + filler.repeat(60),
      'Chapter 3: Normalization\n' + filler.repeat(60),
      'Chapter 4: Indexing & Hashing\n' + filler.repeat(60),
      'Chapter 5: Transaction Management\n' + filler.repeat(60),
      'Chapter 6: Concurrency Control\n' + filler.repeat(60),
      'Chapter 7: Crash Recovery Techniques\n' + filler.repeat(40),
    ];

    const fullText = sections.join('\n');
    expect(fullText.length).toBeGreaterThan(50000);

    const candidates = extractCandidateHeadings(fullText);
    expect(candidates.some((c) => c.text.includes('Chapter 1'))).toBe(true);
    expect(candidates.some((c) => c.text.includes('Chapter 7'))).toBe(true);

    const result = buildAiHeadingSnippet(fullText, { maxChars: 5500 });
    expect(result.strategy).toBe('headings-prefilter');
    expect(result.snippet.length).toBeLessThanOrEqual(5500);
    expect(result.snippet).toContain('Chapter 1: Database Fundamentals');
    expect(result.snippet).toContain('Chapter 7: Crash Recovery Techniques');
    expect(result.compressionRatio).toBeLessThan(0.1);
  });

  it('samples start, middle, and end when text has almost no detectable headings', () => {
    const prose = 'this sentence explains a concept without uppercase headings anywhere ';
    const startBlock = 'START_SECTION ' + prose.repeat(120);
    const midBlock = prose.repeat(60) + 'MIDDLE_SECTION ' + prose.repeat(60);
    const endBlock = prose.repeat(115) + 'END_SECTION ' + prose.repeat(5);
    const combined = `${startBlock}\n${midBlock}\n${endBlock}`;

    const result = buildAiHeadingSnippet(combined, { maxChars: 3000 });
    expect(result.strategy).toBe('sampled-fallback');
    expect(result.snippet).toContain('START_SECTION');
    expect(result.snippet).toContain('MIDDLE_SECTION');
    expect(result.snippet).toContain('END_SECTION');
  });

  it('returns short text directly without stripping', () => {
    const shortText = 'Intro note about pointers and memory layout in C.';
    const result = buildAiHeadingSnippet(shortText, { maxChars: 5500 });
    expect(result.strategy).toBe('full-short-text');
    expect(result.snippet).toBe(shortText);
  });
});
