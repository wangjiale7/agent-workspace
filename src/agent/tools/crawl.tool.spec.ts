import { CrawlTool } from './crawl.tool';
import { CRAWL_THRESHOLD, CrawledPage } from '../state';

const makePage = (url: string, charCount: number): CrawledPage => ({
  url,
  content: 'x'.repeat(charCount),
  charCount,
});

describe('CrawlTool.isSufficientForSynthesis — 阈值边界测试', () => {
  let tool: CrawlTool;

  beforeEach(() => {
    // 不需要真实 ConfigService，只测纯逻辑方法
    tool = new CrawlTool({ getOrThrow: () => 'fake-key' } as any);
  });

  it(`pages < ${CRAWL_THRESHOLD.minPages} 时返回 false`, () => {
    const pages = [makePage('a', 600), makePage('b', 600)]; // 2 页
    expect(tool.isSufficientForSynthesis(pages)).toBe(false);
  });

  it(`chars < ${CRAWL_THRESHOLD.minChars} 时返回 false`, () => {
    const pages = [makePage('a', 100), makePage('b', 100), makePage('c', 100)]; // 300 字
    expect(tool.isSufficientForSynthesis(pages)).toBe(false);
  });

  it('恰好达到阈值时返回 true（边界值）', () => {
    const pages = [
      makePage('a', 200),
      makePage('b', 200),
      makePage('c', 100), // 合计 500 字，3 页
    ];
    expect(tool.isSufficientForSynthesis(pages)).toBe(true);
  });

  it('空数组时返回 false', () => {
    expect(tool.isSufficientForSynthesis([])).toBe(false);
  });

  it('充足内容时返回 true', () => {
    const pages = [
      makePage('a', 1000),
      makePage('b', 1000),
      makePage('c', 1000),
    ];
    expect(tool.isSufficientForSynthesis(pages)).toBe(true);
  });
});
