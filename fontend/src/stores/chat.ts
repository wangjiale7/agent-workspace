import { defineStore } from 'pinia'
import { ref } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import { streamChat } from '@/api/chat'
import type { ChatMessage } from '@/types'

export const useChatStore = defineStore('chat', () => {
  const messages = ref<ChatMessage[]>([])
  const sessionId = ref<string | null>(null)
  const isLoading = ref(false)

  /** 当前正在流式接收的消息 ID */
  let streamingId: string | null = null
  /** 用于取消当前请求 */
  let abortController: AbortController | null = null

  function addMessage(role: ChatMessage['role'], content = ''): string {
    const id = uuidv4()
    messages.value.push({
      id,
      role,
      content,
      status: role === 'user' ? 'done' : 'streaming',
      timestamp: Date.now(),
    })
    return id
  }

  function updateMessage(id: string, patch: Partial<ChatMessage>) {
    const msg = messages.value.find((m) => m.id === id)
    if (msg) Object.assign(msg, patch)
  }

  async function sendMessage(userInput: string) {
    if (isLoading.value || !userInput.trim()) return

    // 1. 立刻展示用户消息
    addMessage('user', userInput.trim())

    // 2. 创建占位 AI 消息
    const aiId = addMessage('assistant', '')
    streamingId = aiId
    isLoading.value = true

    abortController = new AbortController()

    try {
      await streamChat(
        userInput.trim(),
        sessionId.value,
        {
          onStatus(text) {
            updateMessage(aiId, { statusText: text })
          },
          onToken(token) {
            const msg = messages.value.find((m) => m.id === aiId)
            if (msg) msg.content += token
          },
          onSuggestions(list) {
            updateMessage(aiId, { suggestions: list })
          },
          onError(errMsg) {
            updateMessage(aiId, {
              content: `⚠️ ${errMsg}`,
              status: 'error',
              statusText: undefined,
            })
          },
          onDone(returnedSessionId) {
            sessionId.value = returnedSessionId
            updateMessage(aiId, { status: 'done', statusText: undefined })
          },
        },
        abortController.signal,
      )
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === 'AbortError'
      if (!isAbort) {
        updateMessage(aiId, {
          content: '⚠️ 网络异常，请检查后端服务是否启动',
          status: 'error',
          statusText: undefined,
        })
      }
    } finally {
      isLoading.value = false
      streamingId = null
      abortController = null
    }
  }

  function stopGeneration() {
    abortController?.abort()
  }

  function clearSession() {
    messages.value = []
    sessionId.value = null
    isLoading.value = false
    abortController?.abort()
  }

  return {
    messages,
    sessionId,
    isLoading,
    sendMessage,
    stopGeneration,
    clearSession,
  }
})
