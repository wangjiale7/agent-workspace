import type { SseEvent } from '@/types'

const API_BASE = '/chat'

export interface StreamCallbacks {
  onStatus: (text: string) => void
  onToken: (token: string) => void
  onSuggestions: (list: string[]) => void
  onError: (msg: string) => void
  onDone: (sessionId: string) => void
}

/**
 * 以 POST + ReadableStream 方式消费 SSE 流。
 * 后端返回 text/event-stream，每条格式：data: {...}\n\n 或 data: [DONE]\n\n
 *
 * 不用原生 EventSource 是因为它只支持 GET 请求。
 */
export async function streamChat(
  message: string,
  sessionId: string | null,
  callbacks: StreamCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
    signal,
  })

  if (!res.ok) {
    callbacks.onError(`请求失败：${res.status}`)
    return
  }

  // 从响应头获取 sessionId（首次对话时后端生成）
  const returnedSessionId = res.headers.get('X-Session-Id') ?? sessionId ?? ''

  const reader = res.body?.getReader()
  if (!reader) {
    callbacks.onError('无法建立流式连接')
    return
  }

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      // 按 \n\n 分割 SSE 事件
      const parts = buffer.split('\n\n')
      buffer = parts.pop() ?? ''

      for (const part of parts) {
        const line = part.trim()
        if (!line.startsWith('data: ')) continue

        const raw = line.slice(6).trim()

        if (raw === '[DONE]') {
          callbacks.onDone(returnedSessionId)
          return
        }

        try {
          const event: SseEvent = JSON.parse(raw)
          switch (event.type) {
            case 'status':
              callbacks.onStatus(event.content as string)
              break
            case 'token':
              callbacks.onToken(event.content as string)
              break
            case 'suggestions':
              callbacks.onSuggestions(event.content as string[])
              break
            case 'error':
              callbacks.onError(event.content as string)
              break
          }
        } catch {
          // 非 JSON 行静默忽略
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}
