<template>
  <div class="workspace">
    <!-- 背景网格 -->
    <div class="bg-grid"></div>
    <div class="bg-vignette"></div>

    <!-- 顶部 header -->
    <header class="ws-header">
      <div class="ws-brand">
        <div class="brand-mark">
          <span class="brand-hex">⬡</span>
          <span class="brand-hex brand-hex--2">⬡</span>
        </div>
        <div class="brand-text">
          <span class="brand-title">INTEL PLATFORM</span>
          <span class="brand-sub">intelligence · research · synthesis</span>
        </div>
      </div>
      <div class="ws-meta">
        <div class="ws-status">
          <span class="pulse-ring"></span>
          <span class="ws-status-text">SYSTEM ONLINE</span>
        </div>
        <div class="ws-date">{{ currentDate }}</div>
      </div>
    </header>

    <!-- 主体 -->
    <main class="ws-main">
      <div class="ws-headline">
        <div class="ws-headline-label">工 作 区</div>
        <h1 class="ws-headline-title">选择你的研究工具</h1>
        <p class="ws-headline-desc">每个模块由专属 AI 智能体驱动，实时调取全网数据，为你生成可信情报</p>
      </div>

      <!-- 工具卡片网格 -->
      <div class="tool-grid">
        <!-- 情报研究员 — 主打卡片 -->
        <div
          class="tool-card tool-card--active"
          :class="{ 'is-entering': cardEntered[0] }"
          @click="enterResearch"
        >
          <div class="card-glow"></div>
          <div class="card-scan-line"></div>
          <div class="card-header">
            <div class="card-icon-wrap">
              <span class="card-icon">⚡</span>
              <div class="card-icon-ring"></div>
            </div>
            <div class="card-badge card-badge--active">运行中</div>
          </div>
          <div class="card-body">
            <h2 class="card-title">情报研究员</h2>
            <p class="card-desc">实时爬取全网信源，多维交叉验证，生成结构化深度情报报告</p>
            <ul class="card-tags">
              <li>全网搜索</li>
              <li>内容萃取</li>
              <li>多轮追问</li>
            </ul>
          </div>
          <div class="card-footer">
            <div class="card-stat">
              <span class="stat-val">Tavily</span>
              <span class="stat-label">搜索引擎</span>
            </div>
            <div class="card-stat">
              <span class="stat-val">kimi-k2.5</span>
              <span class="stat-label">推理模型</span>
            </div>
            <button class="card-enter-btn">
              进入工作台
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>

        <!-- 其余卡片 — 占位 coming soon -->
        <div
          v-for="(card, i) in comingCards"
          :key="card.id"
          class="tool-card tool-card--locked"
          :class="{ 'is-entering': cardEntered[i + 1] }"
        >
          <div class="card-header">
            <div class="card-icon-wrap card-icon-wrap--dim">
              <span class="card-icon">{{ card.icon }}</span>
            </div>
            <div class="card-badge card-badge--soon">即将上线</div>
          </div>
          <div class="card-body">
            <h2 class="card-title card-title--dim">{{ card.title }}</h2>
            <p class="card-desc card-desc--dim">{{ card.desc }}</p>
          </div>
          <div class="card-lock">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
        </div>
      </div>
    </main>

    <!-- 底部 -->
    <footer class="ws-footer">
      <span>Intel Platform v0.1</span>
      <span class="footer-sep">·</span>
      <span>由 LangGraph + vLLM 驱动</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const cardEntered = ref<boolean[]>([false, false, false, false, false, false])

const currentDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).replace(/\//g, '.')
})

const comingCards = [
  { id: 'monitor', icon: '📡', title: '舆情监控', desc: '追踪品牌、人物、事件的实时舆论走向与情感倾向' },
  { id: 'compete', icon: '🎯', title: '竞品分析', desc: '对标竞争对手产品动态、融资信息与策略变化' },
  { id: 'policy', icon: '📋', title: '政策解读', desc: '解析最新行业政策文本，提炼关键影响与应对建议' },
  { id: 'market', icon: '📊', title: '市场洞察', desc: '挖掘行业趋势信号，生成可落地的市场分析报告' },
]

function enterResearch() {
  router.push('/research')
}

onMounted(() => {
  // 卡片依次进入动画
  cardEntered.value.forEach((_, i) => {
    setTimeout(() => {
      cardEntered.value[i] = true
    }, 100 + i * 80)
  })
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap');

/* ---- 基础 ---- */
.workspace {
  position: relative;
  min-height: 100vh;
  background: #070710;
  color: #d0d0e0;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

/* ---- 背景网格 ---- */
.bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(24,160,88,0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(24,160,88,0.04) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
  z-index: 0;
}
.bg-vignette {
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at center, transparent 40%, #070710 100%);
  pointer-events: none;
  z-index: 0;
}

/* ---- Header ---- */
.ws-header {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 48px;
  border-bottom: 1px solid rgba(24,160,88,0.12);
}

.ws-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
.brand-mark {
  position: relative;
  width: 32px;
  height: 32px;
}
.brand-hex {
  position: absolute;
  font-size: 24px;
  color: #18a058;
  line-height: 1;
  top: 0;
  left: 0;
  opacity: 0.9;
}
.brand-hex--2 {
  font-size: 14px;
  color: #36e888;
  top: 10px;
  left: 8px;
  opacity: 0.6;
}
.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.brand-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: #e0e0f0;
}
.brand-sub {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: #3a3a5a;
}

.ws-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.ws-status {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pulse-ring {
  position: relative;
  display: inline-block;
  width: 8px;
  height: 8px;
}
.pulse-ring::before,
.pulse-ring::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
}
.pulse-ring::before {
  background: #18a058;
}
.pulse-ring::after {
  background: rgba(24,160,88,0.4);
  animation: pulse-expand 2s ease-out infinite;
}
@keyframes pulse-expand {
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(2.8); opacity: 0; }
}
.ws-status-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.12em;
  color: #18a058;
}
.ws-date {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: #3a3a5a;
  letter-spacing: 0.05em;
}

/* ---- Main ---- */
.ws-main {
  position: relative;
  z-index: 10;
  flex: 1;
  padding: 48px 48px 32px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.ws-headline {
  margin-bottom: 40px;
  text-align: center;
}
.ws-headline-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  letter-spacing: 0.5em;
  color: #18a058;
  margin-bottom: 14px;
  opacity: 0.8;
}
.ws-headline-title {
  font-size: 32px;
  font-weight: 700;
  color: #eeeeff;
  letter-spacing: 0.02em;
  margin-bottom: 12px;
  text-shadow: 0 0 40px rgba(24,160,88,0.15);
}
.ws-headline-desc {
  font-size: 14px;
  color: #4a4a6a;
  max-width: 520px;
  margin: 0 auto;
  line-height: 1.7;
}

/* ---- 卡片网格 ---- */
.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

/* 卡片通用 */
.tool-card {
  position: relative;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid #1a1a2e;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.4s ease, transform 0.4s ease, border-color 0.25s, box-shadow 0.25s;
}
.tool-card.is-entering {
  opacity: 1;
  transform: translateY(0);
}

/* 激活卡片 */
.tool-card--active {
  border-color: rgba(24,160,88,0.35);
  background: rgba(24,160,88,0.04);
  cursor: pointer;
}
.tool-card--active:hover {
  border-color: rgba(24,160,88,0.7);
  box-shadow: 0 0 32px rgba(24,160,88,0.15), 0 0 64px rgba(24,160,88,0.06);
  transform: translateY(-3px) !important;
}
.tool-card--active:hover .card-enter-btn {
  background: #18a058;
  color: #fff;
  padding-right: 18px;
}
.tool-card--active:hover .card-glow {
  opacity: 1;
}

/* 扫描线动画 */
.card-scan-line {
  position: absolute;
  top: -100%;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(transparent, rgba(24,160,88,0.04), transparent);
  animation: scan-down 4s linear infinite;
  pointer-events: none;
}
@keyframes scan-down {
  0% { top: -60px; }
  100% { top: 100%; }
}

/* 光晕 */
.card-glow {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 120px;
  height: 120px;
  background: radial-gradient(circle, rgba(24,160,88,0.2) 0%, transparent 70%);
  pointer-events: none;
  opacity: 0.5;
  transition: opacity 0.3s;
}

/* 锁定卡片 */
.tool-card--locked {
  cursor: default;
  opacity: 0;
}
.tool-card--locked.is-entering {
  opacity: 1;
  transform: translateY(0);
}
.tool-card--locked:hover {
  border-color: #222235;
}
.card-lock {
  position: absolute;
  bottom: 20px;
  right: 20px;
  color: #2a2a3e;
}

/* ---- 卡片头部 ---- */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card-icon-wrap {
  position: relative;
  width: 44px;
  height: 44px;
  background: rgba(24,160,88,0.08);
  border: 1px solid rgba(24,160,88,0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-icon-wrap--dim {
  background: rgba(255,255,255,0.02);
  border-color: #1a1a2e;
}
.card-icon { font-size: 20px; }
.card-icon-ring {
  position: absolute;
  inset: -4px;
  border-radius: 16px;
  border: 1px solid rgba(24,160,88,0.15);
  animation: ring-pulse 3s ease-in-out infinite;
}
@keyframes ring-pulse {
  0%, 100% { opacity: 0.4; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.05); }
}

.card-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.08em;
  padding: 3px 10px;
  border-radius: 20px;
}
.card-badge--active {
  background: rgba(24,160,88,0.15);
  border: 1px solid rgba(24,160,88,0.4);
  color: #18a058;
}
.card-badge--soon {
  background: rgba(255,255,255,0.04);
  border: 1px solid #222235;
  color: #3a3a5a;
}

/* ---- 卡片主体 ---- */
.card-body { flex: 1; }
.card-title {
  font-size: 18px;
  font-weight: 700;
  color: #e8e8f8;
  margin-bottom: 8px;
  letter-spacing: 0.02em;
}
.card-title--dim { color: #3a3a5a; }
.card-desc {
  font-size: 13px;
  color: #5a5a7a;
  line-height: 1.65;
}
.card-desc--dim { color: #2a2a3e; }

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  list-style: none;
}
.card-tags li {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: rgba(24,160,88,0.7);
  background: rgba(24,160,88,0.06);
  border: 1px solid rgba(24,160,88,0.15);
  border-radius: 4px;
  padding: 2px 8px;
  letter-spacing: 0.05em;
}

/* ---- 卡片底部 ---- */
.card-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(24,160,88,0.1);
}
.card-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.stat-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: #7a7a9a;
}
.stat-label {
  font-size: 10px;
  color: #3a3a5a;
}

.card-enter-btn {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(24,160,88,0.1);
  border: 1px solid rgba(24,160,88,0.35);
  color: #18a058;
  font-size: 13px;
  font-weight: 500;
  padding: 7px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.card-enter-btn:hover {
  background: #18a058;
  color: #fff;
}

/* ---- Footer ---- */
.ws-footer {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: #2a2a3e;
  letter-spacing: 0.05em;
  border-top: 1px solid rgba(24,160,88,0.06);
}
.footer-sep { color: #18a05830; }
</style>
