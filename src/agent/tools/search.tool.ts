import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { tavily } from '@tavily/core';
import { SearchResult } from '../state';

const SEARCH_TIMEOUT_MS = 8000;
const MAX_RESULTS = 5;

@Injectable()
export class SearchTool {
  private readonly logger = new Logger(SearchTool.name);
  private readonly client: ReturnType<typeof tavily>;

  constructor(private readonly config: ConfigService) {
    this.client = tavily({
      apiKey: this.config.getOrThrow<string>('TAVILY_API_KEY'),
    });
  }

  /**
   * 执行搜索，返回 URL + 摘要列表。
   * 若 Tavily 超时或失败，返回空数组（调用方应检查并触发 fallback）。
   *
   * 调用方检查示例：
   *   if (results.length === 0) {
   *     state.fallbackMode = true;
   *     return state;
   *   }
   */
  async search(keywords: string[]): Promise<SearchResult[]> {
    const query = keywords.join(' ');

    try {
      const response = await Promise.race([
        this.client.search(query, {
          maxResults: MAX_RESULTS,
          searchDepth: 'advanced',
        }),
        this.timeout(SEARCH_TIMEOUT_MS),
      ]);

      return (response.results ?? []).map((r) => ({
        url: r.url,
        title: r.title ?? '',
        snippet: r.content ?? '',
      }));
    } catch (err) {
      this.logger.warn(`Tavily 搜索失败，将触发 fallback: ${err.message}`);
      return [];
    }
  }

  private timeout(ms: number): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Tavily 搜索超时 ${ms}ms`)), ms),
    );
  }
}
