import { Injectable, Logger } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { Message } from '../agent/state';

const SESSION_TTL_SECONDS = 60 * 60 * 2; // 2 小时
const HISTORY_WINDOW = 10; // sliding window：传入 LLM 的最近 N 条

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(@InjectRedis() private readonly redis: Redis) {}

  /**
   * 读取会话历史。
   * 若 Redis 不可用，降级为空历史（单轮模式），不抛出异常。
   *
   * Redis 状态：
   *   ┌─────────────────┐       ┌──────────────────────┐
   *   │  sessionId存在   │──YES──▶ 返回最近 N 条历史       │
   *   └────────┬────────┘       └──────────────────────┘
   *            │ NO
   *            ▼
   *   ┌─────────────────┐
   *   │  返回空数组       │  (新会话)
   *   └─────────────────┘
   */
  async getHistory(sessionId: string): Promise<Message[]> {
    try {
      const raw = await this.redis.get(`chat:${sessionId}`);
      if (!raw) return [];
      const history: Message[] = JSON.parse(raw);
      // sliding window：只取最近 HISTORY_WINDOW 条传入 LLM
      return history.slice(-HISTORY_WINDOW);
    } catch (err) {
      this.logger.warn(`Redis 读取失败，降级为无历史模式: ${err.message}`);
      return [];
    }
  }

  /**
   * 追加新一轮消息并写回 Redis。
   * 若 Redis 不可用，静默失败，不影响主流程。
   */
  async appendHistory(
    sessionId: string,
    userMessage: string,
    assistantMessage: string,
  ): Promise<void> {
    try {
      const raw = await this.redis.get(`chat:${sessionId}`);
      const history: Message[] = raw ? JSON.parse(raw) : [];
      history.push(
        { role: 'user', content: userMessage },
        { role: 'assistant', content: assistantMessage },
      );
      await this.redis.setex(
        `chat:${sessionId}`,
        SESSION_TTL_SECONDS,
        JSON.stringify(history),
      );
    } catch (err) {
      this.logger.warn(`Redis 写入失败，本轮历史不会保存: ${err.message}`);
    }
  }
}
