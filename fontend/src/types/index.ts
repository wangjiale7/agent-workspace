export type MessageRole = 'user' | 'assistant'

export type MessageStatus = 'pending' | 'streaming' | 'done' | 'error'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  status: MessageStatus
  /** 流式过程中的进度提示（搜索中/爬取中...） */
  statusText?: string
  /** AI 回答对应的追问建议 */
  suggestions?: string[]
  timestamp: number
}

export interface ChatSession {
  sessionId: string
  messages: ChatMessage[]
  isLoading: boolean
}

/** 后端 SSE 事件格式 */
export interface SseEvent {
  type: 'status' | 'token' | 'suggestions' | 'error'
  content: string | string[]
}
