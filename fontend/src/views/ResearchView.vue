<template>
  <div class="app-layout">
    <!-- 左侧边栏 -->
    <aside class="sidebar">
      <div class="sidebar-top">
        <button class="back-btn" @click="$router.push('/')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          工作区
        </button>
        <div class="logo">
          <span class="logo-icon">⚡</span>
          <span class="logo-text">情报研究员</span>
        </div>
      </div>

      <n-button
        block
        type="primary"
        class="new-chat-btn"
        @click="store.clearSession()"
      >
        + 新对话
      </n-button>

      <div class="sidebar-section">
        <div class="sidebar-label">演示问题</div>
        <div
          v-for="q in demoQuestions"
          :key="q.label"
          class="demo-item"
          @click="startDemo(q.text)"
        >
          <span class="demo-icon">{{ q.icon }}</span>
          <span class="demo-label">{{ q.label }}</span>
        </div>
      </div>

      <div class="sidebar-footer">
        <div class="status-dot" :class="{ active: isBackendAlive }"></div>
        <span class="status-text">
          {{ isBackendAlive ? '后端已连接' : '后端未连接' }}
        </span>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="main-content">
      <ChatWindow />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { NButton } from 'naive-ui'
import ChatWindow from '@/components/ChatWindow.vue'
import { useChatStore } from '@/stores/chat'

const store = useChatStore()
const isBackendAlive = ref(false)

const demoQuestions = [
  { icon: '💰', label: 'AI 融资动态', text: '过去一周，AI 大模型赛道有哪些重要融资动态？' },
  { icon: '📈', label: '宏观经济信号', text: '最新宏观经济数据释放了哪些信号？' },
  { icon: '🚗', label: '新能源政策', text: '新能源汽车行业近期有哪些重大政策变化？' },
  { icon: '🤖', label: 'AI Agent 投资', text: '有哪些 AI Agent 公司近期完成了融资？投资方有哪些共同背景？' },
]

function startDemo(text: string) {
  store.clearSession()
  store.sendMessage(text)
}

async function checkBackend() {
  try {
    const res = await fetch('/health', { signal: AbortSignal.timeout(3000) })
    isBackendAlive.value = res.ok
  } catch {
    isBackendAlive.value = false
  }
}

onMounted(() => {
  checkBackend()
  const t = setInterval(checkBackend, 30_000)
  // cleanup on unmount would be ideal, but this is a single-lifecycle view
  void t
})
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  background: #13131f;
}

.sidebar {
  width: 220px;
  min-width: 220px;
  background: #0d0d1a;
  border-right: 1px solid #1e1e2e;
  display: flex;
  flex-direction: column;
  padding: 16px 12px;
  gap: 12px;
}

.sidebar-top {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid #1e1e2e;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: none;
  border: none;
  color: #555;
  font-size: 12px;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
  transition: color 0.15s, background 0.15s;
  width: fit-content;
}
.back-btn:hover {
  color: #18a058;
  background: rgba(24, 160, 88, 0.08);
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 4px;
}
.logo-icon { font-size: 20px; }
.logo-text { font-size: 15px; font-weight: 600; color: #e0e0f0; }

.new-chat-btn { margin-top: 4px; border-radius: 8px !important; }

.sidebar-section { flex: 1; }
.sidebar-label {
  font-size: 11px;
  color: #444;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0 6px;
  margin-bottom: 6px;
}
.demo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}
.demo-item:hover { background: #1e1e2e; }
.demo-icon { font-size: 14px; }
.demo-label { font-size: 13px; color: #999; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.sidebar-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 6px 4px;
  border-top: 1px solid #1e1e2e;
}
.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e88080;
  transition: background 0.3s;
}
.status-dot.active { background: #18a058; }
.status-text { font-size: 12px; color: #555; }

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
