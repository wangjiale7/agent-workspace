import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { tavily } from '@tavily/core';
// p-limit v3 CommonJS 兼容版本
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pLimit = require('p-limit');
import { CrawledPage, CRAWL_THRESHOLD } from '../state';

/** 每批最多同时发给 Tavily extract 的 URL 数（避免 429） */
const EXTRACT_BATCH_SIZE = 5;
const EXTRACT_TIMEOUT_MS = 30_000;

@Injectable()
export class CrawlTool {
  private readonly logger = new Logger(CrawlTool.name);
  private readonly client: ReturnType<typeof tavily>;

  constructor(private readonly config: ConfigService) {
    this.client = tavily({
      apiKey: this.config.getOrThrow<string>('TAVILY_API_KEY'),
    });
  }

  /**
   * 用 Tavily extract() 批量拉取 URL 全文内容。
   *
   * 相比 Firecrawl，Tavily 在国内网络环境下更可靠；
   * extract() 单次可接受多个 URL，按 EXTRACT_BATCH_SIZE 分批并发调用。
   */
  async crawlUrls(urls: string[]): Promise<CrawledPage[]> {
    const limit = pLimit(2); // 最多 2 个批次并发

    // 按 EXTRACT_BATCH_SIZE 分组
    const batches: string[][] = [];
    for (let i = 0; i < urls.length; i += EXTRACT_BATCH_SIZE) {
      batches.push(urls.slice(i, i + EXTRACT_BATCH_SIZE));
    }

    const batchTasks = batches.map((batch) =>
      limit(async (): Promise<CrawledPage[]> => {
        try {
          const response = await Promise.race([
            this.client.extract(batch, { extractDepth: 'advanced' }),
            this.timeout(EXTRACT_TIMEOUT_MS),
          ]);

          const results: CrawledPage[] = [];
          for (const item of (response as any)?.results ?? []) {
            const content: string = item.rawContent ?? item.content ?? '';
            if (content.trim().length > 0) {
              results.push({
                url: item.url,
                content,
                charCount: content.length,
              });
            }
          }
          return results;
        } catch (err) {
          this.logger.warn(`批次爬取失败（${batch.length} 条 URL）: ${err.message}`);
          return [];
        }
      }),
    );

    const settled = await Promise.allSettled(batchTasks);
    const pages: CrawledPage[] = settled
      .filter((r) => r.status === 'fulfilled')
      .flatMap((r) => (r as PromiseFulfilledResult<CrawledPage[]>).value);

    this.logger.log(
      `爬取完成：${pages.length}/${urls.length} 成功，` +
      `总字数 ${pages.reduce((s, p) => s + p.charCount, 0)}`,
    );

    return pages;
  }

  /** 判断是否达到合成阈值 */
  isSufficientForSynthesis(pages: CrawledPage[]): boolean {
    const totalChars = pages.reduce((s, p) => s + p.charCount, 0);
    return (
      pages.length >= CRAWL_THRESHOLD.minPages &&
      totalChars >= CRAWL_THRESHOLD.minChars
    );
  }

  private timeout(ms: number): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Tavily extract 超时 ${ms}ms`)), ms),
    );
  }
}
