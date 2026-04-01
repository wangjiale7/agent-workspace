import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage, BaseMessage } from '@langchain/core/messages';
import { Message } from '../agent/state';

@Injectable()
export class LlmService {
  private readonly chat: ChatOpenAI;

  constructor(private readonly config: ConfigService) {
    this.chat = new ChatOpenAI({
      modelName: this.config.getOrThrow<string>('vllm.modelId'),
      openAIApiKey: this.config.getOrThrow<string>('vllm.apiKey'),
      configuration: {
        baseURL: this.config.getOrThrow<string>('vllm.baseUrl'),
      },
      streaming: true,
      temperature: 0.3,
    });
  }

  /**
   * 将对话历史转换为 LangChain 消息格式。
   */
  historyToMessages(history: Message[]): BaseMessage[] {
    return history.map((m) =>
      m.role === 'user'
        ? new HumanMessage(m.content)
        : new SystemMessage(m.content),
    );
  }

  /**
   * 流式调用 LLM，通过 async generator 逐块 yield token。
   * 调用方负责捕获异常并发送 SSE error 事件。
   */
  async *streamCompletion(
    systemPrompt: string,
    userMessage: string,
    history: Message[] = [],
  ): AsyncGenerator<string> {
    const messages: BaseMessage[] = [
      new SystemMessage(systemPrompt),
      ...this.historyToMessages(history),
      new HumanMessage(userMessage),
    ];

    const stream = await this.chat.stream(messages);
    for await (const chunk of stream) {
      const token = chunk.content?.toString() ?? '';
      if (token) yield token;
    }
  }

  /**
   * 非流式调用，用于 query_analysis 关键词提取（结果短，不需要流式）。
   */
  async complete(systemPrompt: string, userMessage: string): Promise<string> {
    const result = await this.chat.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userMessage),
    ]);
    return result.content?.toString() ?? '';
  }
}
