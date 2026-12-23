<template>
  <div ref="scrollRef" class="sove-scroll">
    <section class="sove-hero">
      <div ref="appRef" class="sove-app" :data-char="activeCharacter.id">
        <canvas ref="bokehCanvasRef" class="sove-layer" aria-hidden="true"></canvas>
        <canvas ref="portraitCanvasRef" class="sove-layer" aria-hidden="true"></canvas>

        <div class="sove-layer sove-vignette" aria-hidden="true"></div>
        <div class="sove-layer sove-scanlines" aria-hidden="true"></div>
        <div ref="irisRef" class="sove-iris" aria-hidden="true"><canvas></canvas></div>
        <div ref="glintRef" class="sove-glint" :class="{ 'is-flashing': glintVisible }" aria-hidden="true"></div>

        <main class="sove-hud pointer-events-none">
          <div class="sove-brand" :class="{ 'is-visible': elapsed > 0.05 }">
            <span class="sove-emblem sove-site-glyph" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                <circle cx="12" cy="12" r="2.4" fill="currentColor" />
                <path d="M12 9.6V5.2M14.1 13.2l3.8 2.2M9.9 13.2l-3.8 2.2" stroke="currentColor" stroke-width="1.3" />
              </svg>
            </span>
            <span class="sove-brand-name">卡拉</span>
            <span class="sove-brand-rule"><i></i><b>+</b></span>
          </div>
          <p class="sove-brand-sub">
            <span>{{ typed('UNIFIED LLM GATEWAY', 0.35, 34) }}</span>
            <span>{{ typed('ONE KEY · ALL MODELS', 0.6, 34) }}</span>
          </p>

          <ul class="sove-status">
            <li v-for="(item, index) in activeCharacter.list" :key="item">
              {{ typed(item, statusTimes[index], 28) }}
            </li>
          </ul>
          <div class="sove-mini-bar sove-mini-bar-left" :class="{ 'is-visible': elapsed > 2.1 }"><i></i></div>

          <section class="sove-title" :class="titleClasses">
            <span class="sove-rail"></span>
            <svg class="sove-orbit" viewBox="0 0 600 175" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="soveOrbitGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stop-color="#cfe0ff" stop-opacity="0.05" />
                  <stop offset="0.45" stop-color="#cfe0ff" stop-opacity="0.45" />
                  <stop offset="1" stop-color="#ffffff" stop-opacity="0.95" />
                </linearGradient>
                <filter id="soveCometGlow" x="-200%" y="-200%" width="500%" height="500%">
                  <feGaussianBlur stdDeviation="2.2" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <path ref="orbitPathRef" d="M35 153 C70 95 200 45 360 30 C430 24 490 22 512 30 C522 34 518 44 506 46" />
              <circle ref="cometRef" class="sove-comet" r="2.6" cx="35" cy="153" />
            </svg>
            <h1 class="sove-logo" :aria-label="activeCharacter.name">
              <span class="sove-logo-layer sove-logo-glow" aria-hidden="true">{{ activeCharacter.name }}</span>
              <span class="sove-logo-layer sove-logo-outline" aria-hidden="true">
                <span v-for="(letter, index) in activeCharacter.name" :key="`outline-${index}`" :style="{ '--i': index }">{{ letter }}</span>
              </span>
              <span class="sove-logo-layer sove-logo-fill">
                <span v-for="(letter, index) in activeCharacter.name" :key="`fill-${index}`" :style="{ '--i': index }">{{ letter }}</span>
              </span>
              <span class="sove-logo-layer sove-logo-sweep" aria-hidden="true">{{ activeCharacter.name }}</span>
            </h1>
            <svg class="sove-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0 C12.8 8 16 11.2 24 12 C16 12.8 12.8 16 12 24 C11.2 16 8 12.8 0 12 C8 11.2 11.2 8 12 0Z" fill="currentColor" /></svg>
            <p class="sove-tag-cn"><span class="sove-slashes">//////</span><span class="sove-cn">{{ typed(activeCharacter.tagCn, 3.3, 30) }}</span></p>
            <p class="sove-tag-en" :class="{ 'is-visible': elapsed > 3.65 }">{{ activeCharacter.tagEn }}</p>
          </section>

          <div class="sove-terminal">
            <div>{{ typed(`> ${activeCharacter.term[0]}`, 3.55, 32) }}</div>
            <div>{{ typed(`> ${activeCharacter.term[1]}`, 4.1, 32) }}</div>
            <div>{{ typed(`> ${activeCharacter.term[2]}`, 4.9, 32) }}<span v-if="elapsed > 4.9" class="sove-cursor"></span></div>
          </div>

          <div class="sove-right-column">
            <ul class="sove-status sove-status-right">
              <li v-for="(item, index) in activeCharacter.rlist" :key="`right-${item}-${index}`">{{ typed(item, rightStatusTimes[index], 28) }}</li>
            </ul>
            <div class="sove-mini-bar" :class="{ 'is-visible': elapsed > 1.8 }"><i></i></div>
          </div>

          <div class="sove-foot" :class="{ 'is-visible': elapsed > 0.45 }">
            <span>{{ typed(activeCharacter.foot[0], 0.45, 34) }}</span>
            <span>{{ typed(activeCharacter.foot[1], 0.75, 34) }}</span>
            <i class="sove-foot-arrow"></i>
          </div>
          <div class="sove-corner" :class="{ 'is-visible': elapsed >= 0.25 }" aria-hidden="true">
            <span class="sove-slashes">//////</span>
            <span class="sove-emblem">
              <svg v-if="activeCharacter.id === 'deepseek'" viewBox="0 0 24 24">
                <path d="M3 8.5l4.2 3.6L12 5l4.8 7.1L21 8.5 19.2 18H4.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                <circle cx="3" cy="8.2" r="1.1" fill="currentColor" />
                <circle cx="12" cy="4.6" r="1.1" fill="currentColor" />
                <circle cx="21" cy="8.2" r="1.1" fill="currentColor" />
              </svg>
              <svg v-else-if="activeCharacter.id === 'chatgpt'" viewBox="0 0 24 24">
                <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                <path d="M12 7.6l3.8 2.2v4.4L12 16.4l-3.8-2.2V9.8z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
              </svg>
              <svg v-else viewBox="0 0 24 24">
                <path d="M12 2.5l1.6 6.4L20 7.3l-4.6 4.7L20 16.7l-6.4-1.6L12 21.5l-1.6-6.4L4 16.7l4.6-4.7L4 7.3l6.4 1.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
              </svg>
            </span>
          </div>
        </main>

        <nav class="sove-nav" aria-label="站点导航">
          <a href="#routes">模型与价格</a>
          <a href="#routes">可用渠道</a>
          <a href="#quick-start">接入教程</a>
          <a href="#quick-start">AI 创作台</a>
          <a href="#status" class="sove-nav-status"><span aria-hidden="true">◈</span> 服务状态</a>
          <a href="/docs" class="sove-nav-button">登录</a>
        </nav>

        <section class="sove-dock">
          <div class="sove-cta flex flex-wrap gap-3">
            <a href="/docs" class="sove-button sove-button-primary">立即注册 <span aria-hidden="true">→</span></a>
            <a href="#routes" class="sove-button sove-button-ghost">查看 <span class="text-[var(--accent)]">支持的</span> 模型与价格</a>
          </div>
          <div class="sove-endpoint">
            <span class="sove-endpoint-label">BASE URL</span>
            <code>https://api.sove.online</code>
            <button type="button" @click="copyEndpoint">{{ copied ? '已复制' : '复制' }}</button>
          </div>
        </section>

        <nav
          class="sove-controls"
          aria-label="角色切换"
          :style="{ '--page-progress': pageProgress }"
          @pointerenter="sceneController?.setHoverPaused(true)"
          @pointerleave="sceneController?.setHoverPaused(false)"
        >
          <button class="sove-arrow-button" type="button" aria-label="上一位" @click="changeCharacter(-1)"><svg viewBox="0 0 12 12"><path d="M8 1 3 6l5 5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></button>
          <div class="sove-pages">
            <button
              v-for="(character, index) in characters"
              :key="character.id"
              class="sove-page"
              type="button"
              :aria-label="character.name"
              :aria-current="index === currentIndex"
              @click="setCharacter(index)"
            >
              <span><b>{{ String(index + 1).padStart(2, '0') }}</b><span class="sove-page-name">{{ character.pagerName }}</span></span>
              <span class="sove-page-bar" aria-hidden="true"><i></i></span>
            </button>
          </div>
          <button class="sove-arrow-button" type="button" aria-label="下一位" @click="changeCharacter(1)"><svg viewBox="0 0 12 12"><path d="m4 1 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></button>
          <button class="sove-sound" type="button" :aria-pressed="soundOn" @click="soundOn = !soundOn">SOUND <span :class="{ 'text-[var(--accent)]': soundOn }">{{ soundOn ? 'ON' : 'OFF' }}</span></button>
        </nav>
        <p class="sove-note">卡拉 Sove · 统一大模型网关 · api.sove.online</p>

        <div class="sove-loader" :class="{ 'is-done': isLoaded }">
          <div>LOADING NEURAL ASSETS <span>{{ loadPercent }}%</span></div>
          <div class="sove-loader-bar"><i :style="{ width: `${loadPercent}%` }"></i></div>
        </div>
        <div class="sove-scroll-cue" :class="{ 'is-visible': isLoaded }" aria-hidden="true"><span>SCROLL</span><i></i></div>
      </div>
    </section>

    <div class="sove-page-body">
      <section id="routes" class="mx-auto max-w-[1440px] px-[clamp(18px,4vw,64px)] py-[clamp(56px,7vw,104px)] text-center">
        <header class="mb-[22px] flex items-center justify-center gap-3"><span class="h-px w-[26px] bg-[var(--accent)]"></span><span class="font-mono text-[11px] tracking-[.2em] text-[var(--accent)]">CURRENT MODEL ROUTES</span></header>
        <h2 class="font-display text-[clamp(26px,3.2vw,42px)] font-bold leading-[1.18] tracking-tight text-[#f4f7ff]">先把连接跑稳，再按用途选模型</h2>
        <p class="mt-2 font-mono text-[11px] tracking-[.24em] text-[var(--ink-faint)]">SOVE PSIONIC LINK</p>
        <p class="mx-auto mt-[18px] max-w-[68ch] text-[clamp(13px,1.05vw,15px)] leading-[1.85] text-[var(--ink-dim)]">卡拉不靠堆一串模型名吸引你。先用统一接口完成真实调用，再根据日常办公、编程、生图或复杂任务选择已开通模型。完整范围以控制台为准。</p>
        <div class="mt-[42px] grid gap-[clamp(12px,1.4vw,20px)] text-left lg:grid-cols-3 md:grid-cols-2">
          <article v-for="route in routes" :key="route.id" class="sove-route-card" :data-route="route.id">
            <header class="flex items-center gap-2.5"><span class="sove-route-dot"></span><h3 class="font-display text-[clamp(17px,1.6vw,21px)] font-bold text-[#f4f7ff]">{{ route.name }}</h3><span class="ml-auto font-mono text-[10px] tracking-[.12em] text-[var(--route-color)]">{{ route.tag }}</span></header>
            <dl class="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-2.5 text-[12.5px] leading-[1.7]"><template v-for="row in route.rows" :key="row.label"><dt class="font-mono text-[10.5px] tracking-[.1em] text-[var(--ink-faint)]">{{ row.label }}</dt><dd class="text-[var(--ink-dim)]" v-html="row.value"></dd></template></dl>
            <a href="#quick-start" class="mt-auto font-mono text-[11.5px] tracking-[.04em] text-[var(--route-color)]">查看可用模型 →</a>
          </article>
        </div>
      </section>

      <section id="status" class="mx-auto grid max-w-[1440px] gap-[clamp(18px,2.4vw,44px)] border-t border-[rgba(140,165,210,.12)] px-[clamp(18px,4vw,64px)] py-[clamp(48px,6vw,88px)] md:grid-cols-3">
        <article v-for="item in propsItems" :key="item.index"><span class="font-mono text-[11px] tracking-[.22em] text-[var(--accent)] opacity-70">{{ item.index }}</span><h3 class="mt-3 font-display text-[clamp(16px,1.4vw,19px)] font-bold text-[#f4f7ff]">{{ item.title }}</h3><p class="mt-2.5 text-[clamp(12.5px,1vw,14px)] leading-[1.85] text-[var(--ink-dim)]">{{ item.description }}</p></article>
      </section>

      <section id="quick-start" class="mx-auto max-w-[980px] border-t border-[rgba(140,165,210,.12)] px-[clamp(18px,4vw,64px)] py-[clamp(56px,7vw,104px)]">
        <header class="mb-5 flex items-center gap-3"><span class="h-px w-[26px] bg-[var(--accent)]"></span><span class="font-mono text-[11px] tracking-[.2em] text-[var(--accent)]">QUICK START</span></header>
        <h2 class="font-display text-[clamp(26px,3.2vw,42px)] font-bold leading-[1.18] tracking-tight text-[#f4f7ff]">三条命令就能跑通</h2>
        <div class="sove-code-block mt-7"><button type="button" class="sove-snippet-copy" @click="copySnippet">{{ snippetCopied ? '已复制' : '复制' }}</button><pre>{{ quickSnippet }}</pre></div>
        <div class="flex flex-wrap gap-[26px]"><a href="/docs" class="sove-link">进入控制台 →</a><a href="#quick-start" class="sove-link">完整接入文档 →</a></div>
      </section>

      <footer class="flex flex-wrap items-center gap-x-[34px] gap-y-[18px] border-t border-[rgba(140,165,210,.14)] bg-[#02050a] px-[clamp(18px,4vw,64px)] py-[clamp(26px,2.6vw,40px)] text-xs">
        <div class="flex flex-wrap items-baseline gap-2.5"><span class="font-display text-sm font-bold text-[#eef3ff]">卡拉 Sove</span><span class="text-[11.5px] text-[var(--ink-faint)]">一个 Key 接入全部已开通模型</span></div>
        <nav class="flex flex-wrap gap-[18px] md:ml-auto"><a href="#routes" class="text-[11.5px] text-[var(--ink-dim)]">模型广场</a><a href="#routes" class="text-[11.5px] text-[var(--ink-dim)]">价格</a><a href="#quick-start" class="text-[11.5px] text-[var(--ink-dim)]">接入文档</a><a href="/docs" class="text-[11.5px] text-[var(--ink-dim)]">服务条款</a><a href="/docs" class="text-[11.5px] text-[var(--ink-dim)]">隐私政策</a></nav>
        <div class="flex flex-wrap items-center gap-4"><span class="sove-live"><i></i> API 服务正常</span><span class="font-mono text-[10.5px] tracking-[.04em] text-[var(--ink-faint)]">© 2026 卡拉</span></div>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import chatgptClosed from '@/assets/images/chatgpt-closed.webp'
import chatgptRender from '@/assets/images/chatgpt-render.webp'
import chatgptWire from '@/assets/images/chatgpt-wire.webp'
import claudeClosed from '@/assets/images/claude-closed.webp'
import claudeRender from '@/assets/images/claude-render.webp'
import claudeWire from '@/assets/images/claude-wire.webp'
import deepseekClosed from '@/assets/images/deepseek-closed.webp'
import deepseekRender from '@/assets/images/deepseek-render.webp'
import deepseekWire from '@/assets/images/deepseek-wire.webp'
import { createSoveScene } from '@/utils/hero-scene.js'

const characters = [
  { id: 'deepseek', name: 'DeepSeek', pagerName: 'DEEPSEEK', sub: ['AI ASSISTANT', 'FOR A BETTER TOMORROW'], list: ['ANALYSIS', 'THINKING', 'SEARCHING', 'GENERATING', 'SOLVING'], rlist: ['MORE', 'INTELLIGENT', 'MORE', 'CREATIVE'], tagCn: '欢迎来到专业工作模式', tagEn: 'PROFESSIONAL WORK MODE', term: ['connecting api.sove.online...', 'protocol openai-compatible / chat.completions', 'ready'], foot: ['YOUR AI COMPANION', 'FOR A SMARTER FUTURE'], colors: { accent: '#38d9c6', code: '#45f59c', glow: '#6ea8ff', chromeTop: '#ffffff', chromeMid: '#9fb0d9', bokeh: ['#3b6dff', '#56a0ff', '#2b4fd1', '#38d9c6'] }, assets: { render: deepseekRender, wire: deepseekWire, closed: deepseekClosed } },
  { id: 'chatgpt', name: 'ChatGPT', pagerName: 'CHATGPT', sub: ['AI ASSISTANT', 'FOR EVERYONE, EVERYWHERE'], list: ['CHATTING', 'REASONING', 'CODING', 'DRAWING', 'BROWSING'], rlist: ['MORE', 'HELPFUL', 'MORE', 'VERSATILE'], tagCn: '欢迎来到全能对话模式', tagEn: 'UNIVERSAL CHAT MODE', term: ['connecting api.sove.online...', 'protocol responses / chat.completions', 'ready'], foot: ['ASK ANYTHING', 'CREATE ANYTHING'], colors: { accent: '#22d3a6', code: '#5ff5cf', glow: '#7fe8d2', chromeTop: '#ffffff', chromeMid: '#a3c7bf', bokeh: ['#1fbf95', '#5fe0c4', '#9fd8cf', '#e6f2ef'] }, assets: { render: chatgptRender, wire: chatgptWire, closed: chatgptClosed } },
  { id: 'claude', name: 'Claude', pagerName: 'CLAUDE', sub: ['AI ASSISTANT', 'HELPFUL · HONEST · HARMLESS'], list: ['READING', 'WRITING', 'CODING', 'REASONING', 'REFLECTING'], rlist: ['MORE', 'THOUGHTFUL', 'MORE', 'CAREFUL'], tagCn: '欢迎来到深度协作模式', tagEn: 'THOUGHTFUL COLLABORATION MODE', term: ['connecting api.sove.online...', 'protocol anthropic-compatible / messages', 'ready'], foot: ['YOUR THINKING PARTNER', 'FOR A KINDER FUTURE'], colors: { accent: '#f0915f', code: '#ffc27a', glow: '#ffab73', chromeTop: '#fffaf4', chromeMid: '#d9b49a', bokeh: ['#ff9a4d', '#ffc06b', '#d9603a', '#ffd9a8'] }, assets: { render: claudeRender, wire: claudeWire, closed: claudeClosed } },
]

const routes = [
  { id: 'deepseek', name: 'DeepSeek', tag: '深度思考', rows: [{ label: '适合', value: '长文推理、代码理解、复杂任务拆解' }, { label: '接入', value: '<code>DeepSeek</code> 及同族模型' }, { label: '路线', value: '自有池直连 · 首字延迟优先' }] },
  { id: 'chatgpt', name: 'GPT', tag: '全能对话', rows: [{ label: '适合', value: '日常办公、通用问答、多轮协作' }, { label: '接入', value: '<code>GPT</code> 高速稳定组' }, { label: '路线', value: '多上游负载均衡 · 失败自动切换' }] },
  { id: 'claude', name: 'Claude', tag: '深度协作', rows: [{ label: '适合', value: '长文档处理、写作、结构化输出' }, { label: '接入', value: 'Anthropic 兼容 <code>/v1/messages</code>' }, { label: '路线', value: 'x-api-key 直传 · 原生协议' }] },
]

const propsItems = [
  { index: '01', title: '快速优先', description: '减少等待，专注完成任务。首字延迟按分组单独观测，慢的路线会被自动挪走。' },
  { index: '02', title: '稳定优先', description: '持续维护可用线路与接入体验。上游异常时切换而不是报错，调用记录可回溯。' },
  { index: '03', title: 'OpenAI 兼容', description: '主流客户端可直接接入。改一个 Base URL 和 Key 就能用，不用改代码。' },
]

const quickSnippet = `Base URL: https://api.sove.online/v1
API Key:  在控制台创建的密钥
Model:    你所在分组可用的模型名

curl https://api.sove.online/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"YOUR_MODEL","messages":[{"role":"user","content":"你好"}],"stream":true}'`

const scrollRef = ref(null)
const appRef = ref(null)
const bokehCanvasRef = ref(null)
const portraitCanvasRef = ref(null)
const irisRef = ref(null)
const glintRef = ref(null)
const orbitPathRef = ref(null)
const cometRef = ref(null)
const currentIndex = ref(0)
const elapsed = ref(0)
const pageProgress = ref(0)
const isLoaded = ref(false)
const loadPercent = ref(0)
const copied = ref(false)
const snippetCopied = ref(false)
const soundOn = ref(false)
const glintVisible = ref(false)
const activeCharacter = computed(() => characters[currentIndex.value])
const statusTimes = [0.5, 0.85, 1.2, 1.55, 1.9]
const rightStatusTimes = [0.75, 1.05, 1.35, 1.65]
const titleClasses = computed(() => ({ 'is-orbit': elapsed.value >= 1.6, 'is-rail': elapsed.value >= 2.2, 'is-drawn': elapsed.value >= 2.5, 'is-filled': elapsed.value >= 3, 'is-shining': elapsed.value >= 3.9 }))
let sceneController = null

function typed(text, startAt, charactersPerSecond) {
  const count = Math.max(0, Math.min(text.length, Math.floor((elapsed.value - startAt) * charactersPerSecond)))
  return text.slice(0, count)
}

function updateOrbit(time) {
  const path = orbitPathRef.value
  const comet = cometRef.value
  if (!path || !comet) return
  const length = path.getTotalLength()
  const amount = Math.max(0, Math.min(1, (time - 1.6) / 1.3))
  path.style.strokeDasharray = `${length}`
  path.style.strokeDashoffset = `${length * (1 - amount)}`
  const point = path.getPointAtLength(length * Math.min(amount, 0.93))
  comet.setAttribute('cx', point.x.toFixed(1))
  comet.setAttribute('cy', point.y.toFixed(1))
  comet.setAttribute('r', (2.4 + Math.sin(time * 3) * 0.5).toFixed(2))
}

function changeCharacter(direction) {
  sceneController?.selectCharacter(currentIndex.value + direction)
}

function setCharacter(index) {
  sceneController?.selectCharacter(index)
}

async function copyEndpoint() {
  await navigator.clipboard?.writeText('https://api.sove.online')
  copied.value = true
  window.setTimeout(() => { copied.value = false }, 1400)
}

async function copySnippet() {
  await navigator.clipboard?.writeText(quickSnippet)
  snippetCopied.value = true
  window.setTimeout(() => { snippetCopied.value = false }, 1400)
}

onMounted(() => {
  if (!appRef.value || !bokehCanvasRef.value || !portraitCanvasRef.value || !irisRef.value || !glintRef.value) return
  sceneController = createSoveScene({
    app: appRef.value,
    bokehCanvas: bokehCanvasRef.value,
    portraitCanvas: portraitCanvasRef.value,
    irisElement: irisRef.value,
    glintElement: glintRef.value,
    characters,
    onIndexChange: (index) => { currentIndex.value = index },
    onTimeChange: (time, progress) => {
      elapsed.value = time
      pageProgress.value = progress
      updateOrbit(time)
    },
    onLoadProgress: (progress) => { loadPercent.value = progress },
    onLoaded: () => { isLoaded.value = true },
  })
  void sceneController.start()
})

onBeforeUnmount(() => { sceneController?.dispose() })
</script>

<style lang="css" scoped src="@/assets/styles/hero.css"></style>
