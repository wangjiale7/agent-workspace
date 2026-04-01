<template>
  <div class="chat-window">
    <!-- 消息列表区 -->
    <div ref="scrollEl" class="messages-area">
      <!-- 空状态引导 -->
      <div v-if="store.messages.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">情报研究员</div>
        <div class="empty-desc">
          实时爬取全网，为你生成结构化情报报告<br />
          支持多轮追问，信息来源可溯
        </div>
        <div class="starter-chips">
          <div
            v-for="s in starterQuestions"
            :key="s"
            class="starter-chip"
            @click="handleSuggestion(s)"
          >
            {{ s }}
          </div>
        </div>
      </div>

      <!-- 消息列表 -->
      <MessageItem
        v-for="msg in store.messages"
        :key="msg.id"
        :message="msg"
        @suggest="handleSuggestion"
      />
    </div>

    <!-- 底部输入区 -->
    <div class="input-area">
      <div class="input-wrapper">
        <n-input
          v-model:value="inputText"
          type="textarea"
          :autosize="{ minRows: 1, maxRows: 5 }"
          placeholder="输入你的问题，如：过去一周 AI 赛道有哪些重要融资动态？"
          :disabled="store.isLoading"
          class="chat-input"
          @keydown.enter.exact.prevent="handleSend"
          @keydown.enter.shift.exact="inputText += '\n'"
        />
        <div class="input-actions">
          <!-- 停止生成 -->
          <n-button
            v-if="store.isLoading"
            circle
            type="error"
            size="medium"
            @click="store.stopGeneration()"
          >
            <template #icon>
              <n-icon><StopCircleOutline /></n-icon>
            </template>
          </n-button>
          <!-- 发送 -->
          <n-button
            v-else
            circle
            type="primary"
            size="medium"
            :disabled="!inputText.trim()"
            @click="handleSend"
          >
            <template #icon>
              <n-icon><SendOutline /></n-icon>
            </template>
          </n-button>
        </div>
      </div>
      <div class="input-hint">
        Enter 发送 · Shift+Enter 换行
        <span v-if="store.sessionId" class="session-badge">
          · 会话 {{ store.sessionId.slice(0, 8) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { NInput, NButton, NIcon } from 'naive-ui'
import { SendOutline, StopCircleOutline } from '@vicons/ionicons5'
import MessageItem from './MessageItem.vue'
import { useChatStore } from '@/stores/chat'

const store = useChatStore()
const inputText = ref('')
const scrollEl = ref<HTMLElement | null>(null)

const starterQuestions = [
  '过去一周，AI 大模型赛道有哪些重要融资动态？',
  '最新宏观经济数据释放了哪些信号？',
  '新能源汽车行业近期有哪些重大政策变化？',
  '有哪些 AI Agent 公司近期完成了 A 轮融资？',
]

function handleSend() {
  if (!inputText.value.trim() || store.isLoading) return
  store.sendMessage(inputText.value)
  inputText.value = ''
}

function handleSuggestion(text: string) {
  inputText.value = text
  handleSend()
}

// 新消息出现时自动滚动到底部
watch(
  () => store.messages.map((m) => m.content).join(''),
  () => {
    nextTick(() => {
      if (scrollEl.value) {
        scrollEl.value.scrollTop = scrollEl.value.scrollHeight
      }
    })
  },
)
</script>

<style scoped>
.chat-window {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #13131f;
  color: #d0d0e0;
}

/* 消息区 */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
  scroll-behavior: smooth;
}
.messages-area::-webkit-scrollbar { width: 4px; }
.messages-area::-webkit-scrollbar-track { background: transparent; }
.messages-area::-webkit-scrollbar-thumb { background: #2d2d3f; border-radius: 2px; }

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px 40px;
  text-align: center;
}
.empty-icon { font-size: 48px; margin-bottom: 16px; }
.empty-title {
  font-size: 22px;
  font-weight: 600;
  color: #e0e0f0;
  margin-bottom: 10px;
}
.empty-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.8;
  margin-bottom: 28px;
}
.starter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  max-width: 640px;
}
.starter-chip {
  background: #1e1e2e;
  border: 1px solid #2d2d3f;
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 13px;
  color: #aaa;
  cursor: pointer;
  transition: all 0.2s;
}
.starter-chip:hover {
  border-color: #18a058;
  color: #18a058;
  background: #18a0580f;
}

/* 输入区 */
.input-area {
  padding: 12px 20px 16px;
  border-top: 1px solid #1e1e2e;
  background: #13131f;
}
.input-wrapper {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}
.chat-input {
  flex: 1;
}
:deep(.n-input) {
  background: #1e1e2e !important;
  border-color: #2d2d3f !important;
  border-radius: 12px !important;
  color: #d0d0e0 !important;
}
:deep(.n-input:focus-within) {
  border-color: #18a058 !important;
}
:deep(.n-input__textarea-el) {
  color: #d0d0e0 !important;
  font-size: 14px !important;
  line-height: 1.6 !important;
}

.input-actions { padding-bottom: 4px; }

.input-hint {
  font-size: 11px;
  color: #444;
  margin-top: 6px;
  padding-left: 2px;
}
.session-badge {
  color: #18a058;
  opacity: 0.7;
}
</style>
