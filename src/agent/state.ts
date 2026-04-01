export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
}

export interface CrawledPage {
  url: string;
  content: string;
  charCount: number;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * LangGraph StateGraph 各节点间共享的状态对象。
 *
 * 数据流：
 *   query_analysis → web_search → content_crawl
 *                                      │
 *                    阈值检查（pages>=3 AND chars>=500）
 *                    ├─ YES → synthesize → format_response
 *                    └─ NO  → fallback_llm → format_response
 */
export interface ResearchState {
  /** 用户原始问题 */
  userQuery: string;

  /** query_analysis 节点提取的搜索关键词（1-3 组） */
  searchKeywords: string[];

  /** Tavily 搜索返回的 URL + 摘要列表 */
  searchResults: SearchResult[];

  /** Tavily extract() 拉取的页面全文内容（失败的页面不含在内） */
  crawledPages: CrawledPage[];

  /** synthesize 或 fallback_llm 生成的最终摘要 */
  synthesisResult: string;

  /** 推荐追问建议（3-5 条） */
  followUpSuggestions: string[];

  /** 是否进入降级模式（爬取内容不足阈值时为 true） */
  fallbackMode: boolean;

  /** 从 Redis 注入的本轮对话历史（sliding window，最多 10 条） */
  conversationHistory: Message[];
}

/** content_crawl 节点使用的阈值 */
export const CRAWL_THRESHOLD = {
  minPages: 3,
  minChars: 500,
} as const;
