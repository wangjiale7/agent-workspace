import { Injectable, Logger } from '@nestjs/common';
import { StateGraph, END } from '@langchain/langgraph';
import { ResearchState, CRAWL_THRESHOLD } from './state';
import { SearchTool } from './tools/search.tool';
import { CrawlTool } from './tools/crawl.tool';
import { LlmService } from '../llm/llm.service';

/**
 * LangGraph 工作流（每次请求创建新的执行实例，状态完全隔离）。
 *
 *   query_analysis
 *        │
 *   web_search
 *        │
 *   content_crawl
 *        │
 *   check_threshold ─── NO ──▶ fallback_llm ─▶ format_response
 *        │
 *       YES
 *        │
 *   synthesize ──────────────────────────────▶ format_response
 */
@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);

  constructor(
    private readonly search: SearchTool,
    private readonly crawl: CrawlTool,
    private readonly llm: LlmService,
  ) {}

  /**
   * 执行研究工作流，通过 async generator 流式 yield 文本 token。
   * 状态变化在生成器内部顺序推进，保证并发请求互不干扰。
   */
  async *runResearch(
    userQuery: string,
    conversationHistory: import('./state').Message[],
  ): AsyncGenerator<string> {
    const state: ResearchState = {
      userQuery,
      searchKeywords: [],
      searchResults: [],
      crawledPages: [],
      synthesisResult: '',
      followUpSuggestions: [],
      fallbackMode: false,
      conversationHistory,
    };

    // ── 节点 1：query_analysis ──────────────────────────────────────
    yield '[STATUS] 正在分析问题...\n';
    state.searchKeywords = await this.nodeQueryAnalysis(state.userQuery);
    this.logger.debug(`搜索关键词: ${state.searchKeywords.join(', ')}`);

    // ── 节点 2：web_search ─────────────────────────────────────────
    yield '[STATUS] 正在搜索全网...\n';
    state.searchResults = await this.search.search(state.searchKeywords);

    if (state.searchResults.length === 0) {
      state.fallbackMode = true;
      this.logger.warn('Tavily 返回空结果，触发 fallback');
    }

    // ── 节点 3：content_crawl（仅在有搜索结果时执行）────────────────
    if (!state.fallbackMode) {
      yield '[STATUS] 正在爬取相关页面...\n';
      const urls = state.searchResults.map((r) => r.url);
      state.crawledPages = await this.crawl.crawlUrls(urls);

      if (!this.crawl.isSufficientForSynthesis(state.crawledPages)) {
        state.fallbackMode = true;
        this.logger.warn(
          `爬取内容不足阈值（${state.crawledPages.length} 页），触发 fallback`,
        );
      }
    }

    // ── 节点 4a / 4b：synthesize 或 fallback_llm ───────────────────
    yield '[STATUS] 正在分析整合...\n';

    const systemPrompt = state.fallbackMode
      ? this.buildFallbackPrompt()
      : this.buildSynthesisPrompt(state);

    const fullResponse: string[] = [];

    try {
      for await (const token of this.llm.streamCompletion(
        systemPrompt,
        state.userQuery,
        state.conversationHistory,
      )) {
        fullResponse.push(token);
        yield token;
      }
    } catch (err) {
      this.logger.error(`LLM 流式输出失败: ${err.message}`);
      yield '[ERROR] 分析失败，请重试';
      return;
    }

    state.synthesisResult = fullResponse.join('');

    // ── 节点 5：format_response（追问建议）─────────────────────────
    const suggestions = await this.nodeFollowUpSuggestions(
      state.userQuery,
      state.synthesisResult,
    );
    state.followUpSuggestions = suggestions;

    // 输出追问建议（结构化 JSON，前端解析）
    yield `\n[SUGGESTIONS] ${JSON.stringify(suggestions)}`;
  }

  // ── 内部节点方法 ───────────────────────────────────────────────

  private async nodeQueryAnalysis(query: string): Promise<string[]> {
    const prompt = `你是搜索关键词提取专家。
用户问题：${query}
提取 2-3 个最有效的中文搜索关键词，用于在搜索引擎获取最相关的结果。
只返回关键词列表，JSON 格式：["关键词1", "关键词2", "关键词3"]
不要返回任何其他内容。`;

    try {
      const raw = await this.llm.complete('', prompt);
      const match = raw.match(/\[.*?\]/s);
      if (match) return JSON.parse(match[0]);
    } catch (err) {
      this.logger.warn(`关键词提取失败，使用原始问题: ${err.message}`);
    }
    return [query];
  }

  private async nodeFollowUpSuggestions(
    query: string,
    answer: string,
  ): Promise<string[]> {
    const prompt = `基于用户问题和已有回答，生成 3 个有价值的追问建议。
用户问题：${query}
已有回答摘要（前200字）：${answer.slice(0, 200)}
返回 JSON 数组：["追问1", "追问2", "追问3"]
只返回 JSON，不要其他内容。`;

    try {
      const raw = await this.llm.complete('', prompt);
      const match = raw.match(/\[.*?\]/s);
      if (match) return JSON.parse(match[0]);
    } catch {
      // 追问建议非核心功能，失败时静默
    }
    return [];
  }

  private buildSynthesisPrompt(state: ResearchState): string {
    const context = state.crawledPages
      .map((p, i) => `【来源 ${i + 1}】${p.url}\n${p.content.slice(0, 1500)}`)
      .join('\n\n---\n\n');

    return `你是一位专业的行业情报分析师，擅长从大量信息中提炼关键洞察。

## 参考资料（来自实时网络爬取）
${context}

## 回答要求
1. 用结构化格式回答（使用 Markdown）
2. 先给出 3-5 条核心结论（bullet points）
3. 再展开详细分析（按重要性排序）
4. 在回答末尾列出信息来源（编号对应上方来源）
5. 只基于以上参考资料回答，不要编造信息
6. 使用中文回答`;
  }

  private buildFallbackPrompt(): string {
    return `你是一位专业的行业情报分析师。
由于实时网络数据获取受限，本次回答基于你的训练知识。

## 回答要求
1. 用结构化 Markdown 格式回答
2. 先给出核心结论（bullet points）
3. 再展开详细分析
4. **在回答开头注明**：⚠️ 本回答基于训练数据，非实时信息，仅供参考
5. 使用中文回答`;
  }
}
