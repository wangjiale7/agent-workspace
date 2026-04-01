<template>
  <div class="message-row" :class="message.role">
    <!-- 用户消息 -->
    <div v-if="message.role === 'user'" class="user-bubble">
      <span class="text">{{ message.content }}</span>
    </div>

    <!-- AI 消息 -->
    <div v-else class="ai-bubble">
      <!-- 进度状态 -->
      <div v-if="message.statusText" class="status-bar">
        <n-spin :size="14" />
        <span>{{ message.statusText }}</span>
      </div>

      <!-- 流式占位光标（内容为空且还在流式中时） -->
      <div
        v-if="!message.content && message.status === 'streaming'"
        class="cursor-blink"
      />

      <!-- Markdown 渲染内容 -->
      <div
        v-if="message.content"
        class="markdown-body"
        v-html="renderedContent"
      />

      <!-- 错误状态 -->
      <div v-if="message.status === 'error'" class="error-hint">
        {{ message.content }}
      </div>

      <!-- 追问建议 -->
      <div v-if="message.suggestions?.length" class="suggestions">
        <div class="suggestions-label">你可能还想问：</div>
        <div class="suggestions-chips">
          <n-button
            v-for="(s, i) in message.suggestions"
            :key="i"
            size="small"
            quaternary
            class="chip"
            @click="$emit('suggest', s)"
          >
            {{ s }}
          </n-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { NSpin, NButton } from 'naive-ui'
import { marked } from 'marked'
import type { ChatMessage } from '@/types'

const props = defineProps<{ message: ChatMessage }>()
defineEmits<{ suggest: [text: string] }>()

const renderedContent = computed(() => {
  if (props.message.role !== 'assistant' || !props.message.content) return ''
  // marked.parse 后替换链接，使其在新标签打开
  const html = marked.parse(props.message.content, { breaks: true }) as string
  return html.replace(/<a href=/g, '<a target="_blank" rel="noopener noreferrer" href=')
})
</script>

<style scoped>
.message-row {
  display: flex;
  margin-bottom: 20px;
}

.message-row.user {
  justify-content: flex-end;
}

.message-row.assistant {
  justify-content: flex-start;
}

/* 用户气泡 */
.user-bubble {
  max-width: 70%;
  background: #18a058;
  color: #fff;
  border-radius: 18px 18px 4px 18px;
  padding: 10px 16px;
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

/* AI 气泡 */
.ai-bubble {
  max-width: 80%;
  background: #1e1e2e;
  border: 1px solid #2d2d3f;
  border-radius: 4px 18px 18px 18px;
  padding: 14px 18px;
  font-size: 14px;
  line-height: 1.7;
}

/* 状态栏 */
.status-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #888;
  font-size: 13px;
  margin-bottom: 8px;
}

/* 打字光标 */
.cursor-blink {
  width: 2px;
  height: 18px;
  background: #18a058;
  display: inline-block;
  animation: blink 0.8s step-end infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0; }
}

/* Markdown 样式 */
.markdown-body :deep(p) { margin: 0 0 8px; }
.markdown-body :deep(ul),
.markdown-body :deep(ol) { padding-left: 20px; margin: 8px 0; }
.markdown-body :deep(li) { margin-bottom: 4px; }
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  font-size: 15px;
  font-weight: 600;
  margin: 12px 0 6px;
  color: #e0e0f0;
}
.markdown-body :deep(a) { color: #18a058; text-decoration: none; }
.markdown-body :deep(a:hover) { text-decoration: underline; }
.markdown-body :deep(code) {
  background: #2a2a3e;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 13px;
  color: #7ec8e3;
}
.markdown-body :deep(pre) {
  background: #2a2a3e;
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
  margin: 8px 0;
}
.markdown-body :deep(blockquote) {
  border-left: 3px solid #18a058;
  margin: 8px 0;
  padding-left: 12px;
  color: #aaa;
}
.markdown-body :deep(hr) { border-color: #2d2d3f; margin: 10px 0; }
.markdown-body :deep(strong) { color: #e0e0f0; }

/* 错误提示 */
.error-hint { color: #e88080; font-size: 13px; }

/* 追问建议 */
.suggestions {
  margin-top: 14px;
  border-top: 1px solid #2d2d3f;
  padding-top: 10px;
}
.suggestions-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}
.suggestions-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chip {
  font-size: 12px !important;
  border: 1px solid #2d2d3f !important;
  border-radius: 20px !important;
  color: #aaa !important;
  padding: 0 10px !important;
  transition: all 0.2s;
}
.chip:hover {
  border-color: #18a058 !important;
  color: #18a058 !important;
}
</style>
