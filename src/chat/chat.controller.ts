import {
  Controller,
  Post,
  Body,
  Sse,
  MessageEvent,
  Res,
  ValidationPipe,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { Observable, Subject } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { ChatService } from './chat.service';
import { AgentService } from '../agent/agent.service';
import { CreateChatDto } from './dto/create-chat.dto';

/**
 * 对话接口：
 *
 *   POST /chat
 *   Body: { message: string, sessionId?: string }
 *   Response: text/event-stream (SSE)
 *
 * SSE 事件格式：
 *   data: {"type":"status","content":"正在搜索..."}   ← 进度提示
 *   data: {"type":"token","content":"...文字..."}     ← LLM 流式 token
 *   data: {"type":"suggestions","content":["..."]}    ← 追问建议
 *   data: {"type":"error","content":"..."}            ← 错误信息
 *   data: [DONE]                                      ← 流结束标志
 */
@Controller('chat')
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(
    private readonly chatService: ChatService,
    private readonly agentService: AgentService,
  ) {}

  @Post()
  async chat(
    @Body(new ValidationPipe({ transform: true })) dto: CreateChatDto,
    @Res() res: Response,
  ): Promise<void> {
    const sessionId = dto.sessionId ?? uuidv4();

    // 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('X-Session-Id', sessionId);
    res.flushHeaders();

    const send = (type: string, content: unknown) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type, content })}\n\n`);
      }
    };

    const fullResponse: string[] = [];

    try {
      const history = await this.chatService.getHistory(sessionId);

      for await (const chunk of this.agentService.runResearch(
        dto.message,
        history,
      )) {
        if (chunk.startsWith('[STATUS] ')) {
          send('status', chunk.replace('[STATUS] ', '').trim());
        } else if (chunk.startsWith('[ERROR] ')) {
          send('error', chunk.replace('[ERROR] ', '').trim());
          break;
        } else if (chunk.startsWith('[SUGGESTIONS] ')) {
          try {
            const suggestions = JSON.parse(
              chunk.replace('[SUGGESTIONS] ', ''),
            );
            send('suggestions', suggestions);
          } catch {
            // 追问建议解析失败不影响主流程
          }
        } else {
          fullResponse.push(chunk);
          send('token', chunk);
        }
      }

      // 写回对话历史（静默失败不影响响应）
      if (fullResponse.length > 0) {
        await this.chatService.appendHistory(
          sessionId,
          dto.message,
          fullResponse.join(''),
        );
      }
    } catch (err) {
      this.logger.error(`对话处理异常: ${err.message}`, err.stack);
      send('error', '服务内部错误，请稍后重试');
    } finally {
      if (!res.writableEnded) {
        res.write('data: [DONE]\n\n');
        res.end();
      }
    }
  }
}
