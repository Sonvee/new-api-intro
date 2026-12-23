<template>
  <div ref="scrollRef" class="khala-scroll">
    <section class="khala-hero">
      <div ref="appRef" class="khala-app" :data-char="activeCharacter.id">
        <canvas ref="bokehCanvasRef" class="khala-layer" aria-hidden="true"></canvas>
        <canvas ref="portraitCanvasRef" class="khala-layer" aria-hidden="true"></canvas>

        <div class="khala-layer khala-vignette" aria-hidden="true"></div>
        <div class="khala-layer khala-scanlines" aria-hidden="true"></div>
        <div ref="irisRef" class="khala-iris" aria-hidden="true"><canvas></canvas></div>
        <div ref="glintRef" class="khala-glint" :class="{ 'is-flashing': glintVisible }" aria-hidden="true"></div>

        <main class="khala-hud pointer-events-none">
          <div class="khala-brand" :class="{ 'is-visible': elapsed > 0.05 }">
            <span class="khala-emblem khala-site-glyph" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                <circle cx="12" cy="12" r="2.4" fill="currentColor" />
                <path d="M12 9.6V5.2M14.1 13.2l3.8 2.2M9.9 13.2l-3.8 2.2" stroke="currentColor" stroke-width="1.3" />
              </svg>
            </span>
            <span class="khala-brand-name">卡拉</span>
            <span class="khala-brand-rule"><i></i><b>+</b></span>
          </div>
          <p class="khala-brand-sub">
            <span>{{ typed('UNIFIED LLM GATEWAY', 0.35, 34) }}</span>
            <span>{{ typed('ONE KEY · ALL MODELS', 0.6, 34) }}</span>
          </p>

          <ul class="khala-status">
            <li v-for="(item, index) in activeCharacter.list" :key="item">
              {{ typed(item, statusTimes[index], 28) }}
            </li>
          </ul>
          <div class="khala-mini-bar khala-mini-bar-left" :class="{ 'is-visible': elapsed > 2.1 }"><i></i></div>

          <section class="khala-title" :class="titleClasses">
            <span class="khala-rail"></span>
            <svg class="khala-orbit" viewBox="0 0 600 175" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="khalaOrbitGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stop-color="#cfe0ff" stop-opacity="0.05" />
                  <stop offset="0.45" stop-color="#cfe0ff" stop-opacity="0.45" />
                  <stop offset="1" stop-color="#ffffff" stop-opacity="0.95" />
                </linearGradient>
                <filter id="khalaCometGlow" x="-200%" y="-200%" width="500%" height="500%">
                  <feGaussianBlur stdDeviation="2.2" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <path ref="orbitPathRef" d="M35 153 C70 95 200 45 360 30 C430 24 490 22 512 30 C522 34 518 44 506 46" />
              <circle ref="cometRef" class="khala-comet" r="2.6" cx="35" cy="153" />
            </svg>
            <h1 class="khala-logo" :aria-label="activeCharacter.name">
              <span class="khala-logo-layer khala-logo-glow" aria-hidden="true">{{ activeCharacter.name }}</span>
              <span class="khala-logo-layer khala-logo-outline" aria-hidden="true">
                <span v-for="(letter, index) in activeCharacter.name" :key="`outline-${index}`" :style="{ '--i': index }">{{ letter }}</span>
              </span>
              <span class="khala-logo-layer khala-logo-fill">
                <span v-for="(letter, index) in activeCharacter.name" :key="`fill-${index}`" :style="{ '--i': index }">{{ letter }}</span>
              </span>
              <span class="khala-logo-layer khala-logo-sweep" aria-hidden="true">{{ activeCharacter.name }}</span>
            </h1>
            <svg class="khala-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0 C12.8 8 16 11.2 24 12 C16 12.8 12.8 16 12 24 C11.2 16 8 12.8 0 12 C8 11.2 11.2 8 12 0Z" fill="currentColor" /></svg>
            <p class="khala-tag-cn"><span class="khala-slashes">//////</span><span class="khala-cn">{{ typed(activeCharacter.tagCn, 3.3, 30) }}</span></p>
            <p class="khala-tag-en" :class="{ 'is-visible': elapsed > 3.65 }">{{ activeCharacter.tagEn }}</p>
          </section>

          <div class="khala-terminal">
            <div>{{ typed(`> ${activeCharacter.term[0]}`, 3.55, 32) }}</div>
            <div>{{ typed(`> ${activeCharacter.term[1]}`, 4.1, 32) }}</div>
            <div>{{ typed(`> ${activeCharacter.term[2]}`, 4.9, 32) }}<span v-if="elapsed > 4.9" class="khala-cursor"></span></div>
          </div>

          <div class="khala-right-column">
            <ul class="khala-status khala-status-right">
              <li v-for="(item, index) in activeCharacter.rlist" :key="`right-${item}-${index}`">{{ typed(item, rightStatusTimes[index], 28) }}</li>
            </ul>
            <div class="khala-mini-bar" :class="{ 'is-visible': elapsed > 1.8 }"><i></i></div>
          </div>

          <div class="khala-foot" :class="{ 'is-visible': elapsed > 0.45 }">
            <span>{{ typed(activeCharacter.foot[0], 0.45, 34) }}</span>
            <span>{{ typed(activeCharacter.foot[1], 0.75, 34) }}</span>
            <i class="khala-foot-arrow"></i>
          </div>
          <div class="khala-corner" :class="{ 'is-visible': elapsed > 0.25 }"><span class="khala-slashes">//////</span><span class="khala-emblem"><svg viewBox="0 0 24 24"><path d="M12 2.5l1.6 6.4L20 7.3l-4.6 4.7L20 16.7l-6.4-1.6L12 21.5l-1.6-6.4L4 16.7l4.6 4.7L4 7.3l6.4 1.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /></svg></span></div>
        </main>

        <nav class="khala-nav" aria-label="站点导航">
          <a href="#routes">模型与价格</a>
          <a href="#routes">可用渠道</a>
          <a href="#quick-start">接入教程</a>
          <a href="#quick-start">AI 创作台</a>
          <a href="#status" class="khala-nav-status"><span aria-hidden="true">◈</span> 服务状态</a>
          <a href="/docs" class="khala-nav-button">登录</a>
        </nav>

        <section class="khala-dock">
          <div class="khala-cta flex flex-wrap gap-3">
            <a href="/docs" class="khala-button khala-button-primary">立即注册 <span aria-hidden="true">→</span></a>
            <a href="#routes" class="khala-button khala-button-ghost">查看 <span class="text-[var(--accent)]">支持的</span> 模型与价格</a>
          </div>
          <div class="khala-endpoint">
            <span class="khala-endpoint-label">BASE URL</span>
            <code>https://api.khala.online</code>
            <button type="button" @click="copyEndpoint">{{ copied ? '已复制' : '复制' }}</button>
          </div>
        </section>

        <nav class="khala-controls" aria-label="角色切换">
          <button class="khala-arrow-button" type="button" aria-label="上一位" @click="changeCharacter(-1)"><svg viewBox="0 0 12 12"><path d="M8 1 3 6l5 5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></button>
          <div class="khala-pages">
            <button v-for="(character, index) in characters" :key="character.id" class="khala-page" :class="{ 'is-current': index === currentIndex }" type="button" @click="setCharacter(index)">
              <span><b>0{{ index + 1 }}</b><span class="khala-page-name">{{ character.pagerName }}</span></span>
              <i><span></span></i>
            </button>
          </div>
          <button class="khala-arrow-button" type="button" aria-label="下一位" @click="changeCharacter(1)"><svg viewBox="0 0 12 12"><path d="m4 1 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></button>
          <button class="khala-sound" type="button" :aria-pressed="soundOn" @click="soundOn = !soundOn">SOUND <span :class="{ 'text-[var(--accent)]': soundOn }">{{ soundOn ? 'ON' : 'OFF' }}</span></button>
        </nav>
        <p class="khala-note">卡拉 Khala · 统一大模型网关 · api.khala.online</p>

        <div class="khala-loader" :class="{ 'is-done': isLoaded }">
          <div>LOADING NEURAL ASSETS <span>{{ loadPercent }}%</span></div>
          <div class="khala-loader-bar"><i :style="{ width: `${loadPercent}%` }"></i></div>
        </div>
        <div class="khala-scroll-cue" :class="{ 'is-visible': isLoaded }" aria-hidden="true"><span>SCROLL</span><i></i></div>
      </div>
    </section>

    <div class="khala-page-body">
      <section id="routes" class="mx-auto max-w-[1440px] px-[clamp(18px,4vw,64px)] py-[clamp(56px,7vw,104px)] text-center">
        <header class="mb-[22px] flex items-center justify-center gap-3"><span class="h-px w-[26px] bg-[var(--accent)]"></span><span class="font-mono text-[11px] tracking-[.2em] text-[var(--accent)]">CURRENT MODEL ROUTES</span></header>
        <h2 class="font-display text-[clamp(26px,3.2vw,42px)] font-bold leading-[1.18] tracking-tight text-[#f4f7ff]">先把连接跑稳，再按用途选模型</h2>
        <p class="mt-2 font-mono text-[11px] tracking-[.24em] text-[var(--ink-faint)]">KHALA PSIONIC LINK</p>
        <p class="mx-auto mt-[18px] max-w-[68ch] text-[clamp(13px,1.05vw,15px)] leading-[1.85] text-[var(--ink-dim)]">卡拉不靠堆一串模型名吸引你。先用统一接口完成真实调用，再根据日常办公、编程、生图或复杂任务选择已开通模型。完整范围以控制台为准。</p>
        <div class="mt-[42px] grid gap-[clamp(12px,1.4vw,20px)] text-left lg:grid-cols-3 md:grid-cols-2">
          <article v-for="route in routes" :key="route.id" class="khala-route-card" :data-route="route.id">
            <header class="flex items-center gap-2.5"><span class="khala-route-dot"></span><h3 class="font-display text-[clamp(17px,1.6vw,21px)] font-bold text-[#f4f7ff]">{{ route.name }}</h3><span class="ml-auto font-mono text-[10px] tracking-[.12em] text-[var(--route-color)]">{{ route.tag }}</span></header>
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
        <div class="khala-code-block mt-7"><button type="button" class="khala-snippet-copy" @click="copySnippet">{{ snippetCopied ? '已复制' : '复制' }}</button><pre>{{ quickSnippet }}</pre></div>
        <div class="flex flex-wrap gap-[26px]"><a href="/docs" class="khala-link">进入控制台 →</a><a href="#quick-start" class="khala-link">完整接入文档 →</a></div>
      </section>

      <footer class="flex flex-wrap items-center gap-x-[34px] gap-y-[18px] border-t border-[rgba(140,165,210,.14)] bg-[#02050a] px-[clamp(18px,4vw,64px)] py-[clamp(26px,2.6vw,40px)] text-xs">
        <div class="flex flex-wrap items-baseline gap-2.5"><span class="font-display text-sm font-bold text-[#eef3ff]">卡拉 Khala</span><span class="text-[11.5px] text-[var(--ink-faint)]">一个 Key 接入全部已开通模型</span></div>
        <nav class="flex flex-wrap gap-[18px] md:ml-auto"><a href="#routes" class="text-[11.5px] text-[var(--ink-dim)]">模型广场</a><a href="#routes" class="text-[11.5px] text-[var(--ink-dim)]">价格</a><a href="#quick-start" class="text-[11.5px] text-[var(--ink-dim)]">接入文档</a><a href="/docs" class="text-[11.5px] text-[var(--ink-dim)]">服务条款</a><a href="/docs" class="text-[11.5px] text-[var(--ink-dim)]">隐私政策</a></nav>
        <div class="flex flex-wrap items-center gap-4"><span class="khala-live"><i></i> API 服务正常</span><span class="font-mono text-[10.5px] tracking-[.04em] text-[var(--ink-faint)]">© 2026 卡拉</span></div>
      </footer>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { createKhalaScene } from '@/utils/khala-scene.js'

type Character = {
  id: string
  name: string
  pagerName: string
  sub: string[]
  list: string[]
  rlist: string[]
  tagCn: string
  tagEn: string
  term: string[]
  foot: string[]
  colors: { accent: string; code: string; glow: string; chromeTop: string; chromeMid: string; bokeh: string[] }
  assets: { render: string; wire: string; closed: string }
}

const characters: Character[] = [
  { id: 'deepseek', name: 'DeepSeek', pagerName: 'DEEPSEEK', sub: ['AI ASSISTANT', 'FOR A BETTER TOMORROW'], list: ['ANALYSIS', 'THINKING', 'SEARCHING', 'GENERATING', 'SOLVING'], rlist: ['MORE', 'INTELLIGENT', 'MORE', 'CREATIVE'], tagCn: '欢迎来到专业工作模式', tagEn: 'PROFESSIONAL WORK MODE', term: ['connecting api.khala.online...', 'protocol openai-compatible / chat.completions', 'ready'], foot: ['YOUR AI COMPANION', 'FOR A SMARTER FUTURE'], colors: { accent: '#38d9c6', code: '#45f59c', glow: '#6ea8ff', chromeTop: '#ffffff', chromeMid: '#9fb0d9', bokeh: ['#3b6dff', '#56a0ff', '#2b4fd1', '#38d9c6'] }, assets: { render: '/khala/assets/deepseek-render.webp', wire: '/khala/assets/deepseek-wire.webp', closed: '/khala/assets/deepseek-closed.webp' } },
  { id: 'chatgpt', name: 'ChatGPT', pagerName: 'CHATGPT', sub: ['AI ASSISTANT', 'FOR EVERYONE, EVERYWHERE'], list: ['CHATTING', 'REASONING', 'CODING', 'DRAWING', 'BROWSING'], rlist: ['MORE', 'HELPFUL', 'MORE', 'VERSATILE'], tagCn: '欢迎来到全能对话模式', tagEn: 'UNIVERSAL CHAT MODE', term: ['connecting api.khala.online...', 'protocol responses / chat.completions', 'ready'], foot: ['ASK ANYTHING', 'CREATE ANYTHING'], colors: { accent: '#22d3a6', code: '#5ff5cf', glow: '#7fe8d2', chromeTop: '#ffffff', chromeMid: '#a3c7bf', bokeh: ['#1fbf95', '#5fe0c4', '#9fd8cf', '#e6f2ef'] }, assets: { render: '/khala/assets/chatgpt-render.webp', wire: '/khala/assets/chatgpt-wire.webp', closed: '/khala/assets/chatgpt-closed.webp' } },
  { id: 'claude', name: 'Claude', pagerName: 'CLAUDE', sub: ['AI ASSISTANT', 'HELPFUL · HONEST · HARMLESS'], list: ['READING', 'WRITING', 'CODING', 'REASONING', 'REFLECTING'], rlist: ['MORE', 'THOUGHTFUL', 'MORE', 'CAREFUL'], tagCn: '欢迎来到深度协作模式', tagEn: 'THOUGHTFUL COLLABORATION MODE', term: ['connecting api.khala.online...', 'protocol anthropic-compatible / messages', 'ready'], foot: ['YOUR THINKING PARTNER', 'FOR A KINDER FUTURE'], colors: { accent: '#f0915f', code: '#ffc27a', glow: '#ffab73', chromeTop: '#fffaf4', chromeMid: '#d9b49a', bokeh: ['#ff9a4d', '#ffc06b', '#d9603a', '#ffd9a8'] }, assets: { render: '/khala/assets/claude-render.webp', wire: '/khala/assets/claude-wire.webp', closed: '/khala/assets/claude-closed.webp' } },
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

const quickSnippet = `Base URL: https://api.khala.online/v1
API Key:  在控制台创建的密钥
Model:    你所在分组可用的模型名

curl https://api.khala.online/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"YOUR_MODEL","messages":[{"role":"user","content":"你好"}],"stream":true}'`

const scrollRef = ref<HTMLElement | null>(null)
const appRef = ref<HTMLElement | null>(null)
const bokehCanvasRef = ref<HTMLCanvasElement | null>(null)
const portraitCanvasRef = ref<HTMLCanvasElement | null>(null)
const irisRef = ref<HTMLElement | null>(null)
const glintRef = ref<HTMLElement | null>(null)
const orbitPathRef = ref<SVGPathElement | null>(null)
const cometRef = ref<SVGCircleElement | null>(null)
const currentIndex = ref(0)
const elapsed = ref(0)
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
let sceneController: ReturnType<typeof createKhalaScene> | null = null

function typed(text: string, startAt: number, charactersPerSecond: number): string {
  const count = Math.max(0, Math.min(text.length, Math.floor((elapsed.value - startAt) * charactersPerSecond)))
  return text.slice(0, count)
}

function updateOrbit(time: number): void {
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

function changeCharacter(direction: number): void {
  sceneController?.selectCharacter(currentIndex.value + direction)
}

function setCharacter(index: number): void {
  sceneController?.selectCharacter(index)
}

async function copyEndpoint(): Promise<void> {
  await navigator.clipboard?.writeText('https://api.khala.online')
  copied.value = true
  window.setTimeout(() => { copied.value = false }, 1400)
}

async function copySnippet(): Promise<void> {
  await navigator.clipboard?.writeText(quickSnippet)
  snippetCopied.value = true
  window.setTimeout(() => { snippetCopied.value = false }, 1400)
}

onMounted(() => {
  if (!appRef.value || !bokehCanvasRef.value || !portraitCanvasRef.value || !irisRef.value || !glintRef.value) return
  sceneController = createKhalaScene({
    app: appRef.value,
    bokehCanvas: bokehCanvasRef.value,
    portraitCanvas: portraitCanvasRef.value,
    irisElement: irisRef.value,
    glintElement: glintRef.value,
    characters,
    onIndexChange: (index: number) => { currentIndex.value = index },
    onTimeChange: (time: number) => { elapsed.value = time; updateOrbit(time) },
    onLoadProgress: (progress: number) => { loadPercent.value = progress },
    onLoaded: () => { isLoaded.value = true },
  })
  void sceneController.start()
})

onBeforeUnmount(() => { sceneController?.dispose() })
</script>

<style lang="css" scoped>
@font-face { font-family: 'Chakra Petch'; font-weight: 500; src: url('/khala/fonts/cIflMapbsEk7TDLdtEz1BwkebIlFQA.woff2') format('woff2'); }
@font-face { font-family: 'Chakra Petch'; font-weight: 600; src: url('/khala/fonts/cIflMapbsEk7TDLdtEz1BwkeQI5FQA.woff2') format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 400; src: url('/khala/fonts/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxjPQ.woff2') format('woff2'); }
@font-face { font-family: 'Saira'; font-style: italic; font-weight: 800; src: url('/khala/fonts/memUYa2wxmKQyNkiV50dulWP7s95AqZhzZHcVdxWI9WH-pKByowxkw.woff2') format('woff2'); }

:global(html), :global(body) { margin: 0; background: #02050a; color: #e9eef9; }
:global(body) { overflow: hidden; -webkit-font-smoothing: antialiased; }

.khala-scroll { --bg: #02050a; --ink: #e9eef9; --ink-dim: rgba(205, 216, 238, 0.62); --ink-faint: rgba(190, 204, 232, 0.32); --accent: #38d9c6; --code: #45f59c; --glow: #6ea8ff; --chrome-top: #ffffff; --chrome-mid: #9fb0d9; --f-display: 'Saira', 'Segoe UI', system-ui, sans-serif; --f-hud: 'Chakra Petch', 'Segoe UI', system-ui, sans-serif; --f-mono: 'JetBrains Mono', ui-monospace, Consolas, monospace; --u: min(1vw, 1.7778vh); --hud-xs: max(9px, calc(var(--u) * 0.64)); --hud-s: max(10px, calc(var(--u) * 0.72)); position: fixed; inset: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior-y: contain; background: var(--bg); font-family: var(--f-hud); scrollbar-color: rgba(120, 145, 190, 0.35) transparent; scrollbar-width: thin; }
.khala-scroll::-webkit-scrollbar { width: 8px; }
.khala-scroll::-webkit-scrollbar-track { background: transparent; }
.khala-scroll::-webkit-scrollbar-thumb { background: rgba(120, 145, 190, 0.28); border-radius: 8px; }
.khala-hero { position: relative; height: 100svh; min-height: 520px; overflow: hidden; }
.khala-app { position: absolute; inset: 0; overflow: hidden; background: radial-gradient(120% 90% at 78% 40%, #071022 0%, var(--bg) 62%); }
.khala-app[data-char='chatgpt'] { --accent: #22d3a6; --code: #5ff5cf; --glow: #7fe8d2; background: radial-gradient(120% 90% at 78% 40%, #04130f 0%, var(--bg) 62%); }
.khala-app[data-char='claude'] { --accent: #f0915f; --code: #ffc27a; --glow: #ffab73; background: radial-gradient(120% 90% at 78% 40%, #160b05 0%, var(--bg) 62%); }
.khala-layer { position: absolute; inset: 0; display: block; height: 100%; width: 100%; pointer-events: none; }
.khala-vignette { background: radial-gradient(130% 100% at 70% 45%, transparent 55%, rgba(0, 0, 0, 0.55) 100%), linear-gradient(90deg, rgba(2, 5, 10, 0.55) 0%, transparent 38%); }
.khala-scanlines { background: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.018) 0 1px, transparent 1px 3px); mix-blend-mode: overlay; }
.khala-hud { position: absolute; inset: 0; transition: opacity 0.45s ease, filter 0.45s ease; }
.khala-hud > * { position: absolute; margin: 0; }
.khala-emblem { display: inline-flex; width: max(16px, calc(var(--u) * 1.5)); height: max(16px, calc(var(--u) * 1.5)); color: var(--ink); }
.khala-emblem svg { width: 100%; height: 100%; overflow: visible; }
.khala-site-glyph { color: var(--accent); filter: drop-shadow(0 0 5px color-mix(in srgb, var(--accent) 60%, transparent)); }
.khala-brand { left: 3.1%; top: 5.6%; display: flex; align-items: center; gap: calc(var(--u) * 0.9); }
.khala-brand-name { white-space: nowrap; font-family: var(--f-hud), sans-serif; font-size: max(13px, calc(var(--u) * 1.18)); font-weight: 600; letter-spacing: 0.06em; }
.khala-brand-rule { position: relative; display: block; width: calc(var(--u) * 9); height: 1px; margin-left: calc(var(--u) * 1.2); }
.khala-brand-rule i { position: absolute; inset: 0; background: linear-gradient(90deg, var(--ink-faint), rgba(230, 238, 255, 0.7)); transform: scaleX(0); transform-origin: left; transition: transform 1.1s cubic-bezier(0.2, 0.7, 0.1, 1); }
.khala-brand.is-visible .khala-brand-rule i { transform: scaleX(1); }
.khala-brand-rule b { position: absolute; right: calc(var(--u) * -1.3); top: 50%; color: var(--ink-dim); font-size: max(11px, calc(var(--u) * 1)); font-weight: 400; opacity: 0; transform: translateY(-52%); transition: opacity 0.4s ease 0.9s; }
.khala-brand.is-visible .khala-brand-rule b { opacity: 1; }
.khala-brand-sub { left: 6.25%; top: 10.1%; color: var(--ink-dim); font-size: var(--hud-xs); letter-spacing: 0.17em; line-height: 1.55; }
.khala-brand-sub span { display: block; min-height: 1.55em; }
.khala-status { top: 17.6%; left: 3.2%; padding: 0; color: var(--ink-dim); font-size: var(--hud-xs); letter-spacing: 0.14em; line-height: 1.62; list-style: none; }
.khala-status li { min-height: 1.62em; }
.khala-status-right { position: static; white-space: nowrap; }
.khala-right-column { top: 35.6%; right: 1.4%; width: max(86px, calc(var(--u) * 6.3)); }
.khala-mini-bar { width: calc(var(--u) * 3.4); height: 2px; background: rgba(160, 180, 220, 0.18); opacity: 0; transition: opacity 0.5s ease; }
.khala-mini-bar.is-visible { opacity: 1; }
.khala-mini-bar i { display: block; width: 0; height: 100%; background: var(--accent); box-shadow: 0 0 6px var(--accent); transition: width 1.4s cubic-bezier(0.3, 0.7, 0.2, 1); }
.khala-mini-bar.is-visible i { width: 52%; }
.khala-mini-bar-left { top: 27.6%; left: 3.2%; }
.khala-title { top: 38.6%; left: 7.8%; }
.khala-rail { position: absolute; top: -36%; left: calc(var(--u) * -3.4); width: 1px; height: 150%; background: linear-gradient(180deg, transparent, rgba(220, 232, 255, 0.7) 30%, rgba(220, 232, 255, 0.7) 70%, transparent); transform: scaleY(0); transform-origin: top; transition: transform 0.7s ease; }
.khala-title.is-rail .khala-rail { transform: scaleY(1); }
.khala-logo { position: relative; margin: 0; font-family: var(--f-display); font-size: calc(var(--u) * 6.1); font-style: italic; font-weight: 800; line-height: 1; letter-spacing: 0.005em; white-space: nowrap; }
.khala-logo-layer { display: block; }
.khala-logo-layer:not(.khala-logo-fill) { position: absolute; top: 0; left: 0; }
.khala-logo-outline span, .khala-logo-fill span { display: inline-block; }
.khala-logo-outline span { color: transparent; opacity: 0; filter: blur(4px); transform: translateX(-0.12em) skewX(-8deg); -webkit-text-stroke: max(1px, calc(var(--u) * 0.07)) rgba(205, 222, 255, 0.85); transition: opacity 0.35s ease calc(var(--i) * 70ms), transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) calc(var(--i) * 70ms), filter 0.4s ease calc(var(--i) * 70ms); }
.khala-title.is-drawn .khala-logo-outline span { opacity: 1; filter: none; transform: none; }
.khala-title.is-filled .khala-logo-outline span { opacity: 0.25; }
.khala-logo-fill span { color: transparent; opacity: 0; background: linear-gradient(180deg, var(--chrome-top), #eef3ff 36%, var(--chrome-mid) 52%, #f3f6ff 66%, color-mix(in srgb, var(--chrome-mid) 70%, #fff) 100%); background-clip: text; -webkit-background-clip: text; transition: opacity 0.5s ease calc(var(--i) * 60ms); }
.khala-title.is-filled .khala-logo-fill span { opacity: 1; }
.khala-logo-glow { color: var(--glow); filter: blur(calc(var(--u) * 1.1)); opacity: 0; transition: opacity 1s ease; }
.khala-title.is-filled .khala-logo-glow { opacity: 0.5; }
.khala-logo-sweep { color: transparent; opacity: 0; background: linear-gradient(105deg, transparent 0 40%, rgba(255, 255, 255, 0.95) 48%, rgba(255, 255, 255, 0.2) 54%, transparent 60% 100%); background-clip: text; -webkit-background-clip: text; background-size: 300% 100%; background-position: 120% 0; }
.khala-title.is-shining .khala-logo-sweep { opacity: 1; animation: khala-sweep 5.2s ease-in-out infinite; }
@keyframes khala-sweep { 0% { background-position: 120% 0; } 32%, 100% { background-position: -20% 0; } }
.khala-orbit { position: absolute; top: -92%; left: -11.6%; width: 116.5%; height: 269%; overflow: visible; pointer-events: none; }
.khala-orbit path { fill: none; stroke: url(#khalaOrbitGrad); stroke-width: 1.2; vector-effect: non-scaling-stroke; }
.khala-comet { fill: #fff; filter: url(#khalaCometGlow); opacity: 0; }
.khala-title.is-orbit .khala-comet { opacity: 1; }
.khala-spark { position: absolute; top: 22%; left: calc(100% + var(--u) * 0.5); width: calc(var(--u) * 1.6); height: calc(var(--u) * 1.6); color: #fff; opacity: 0; transform: scale(0.2) rotate(-40deg); filter: drop-shadow(0 0 6px var(--glow)); transition: opacity 0.4s ease, transform 0.7s cubic-bezier(0.2, 1.4, 0.4, 1); }
.khala-title.is-filled .khala-spark { opacity: 1; transform: none; animation: khala-twinkle 2.6s ease-in-out 1s infinite; }
@keyframes khala-twinkle { 50% { opacity: 0.55; transform: scale(0.8); } }
.khala-tag-cn { position: absolute; top: calc(100% + var(--u) * 1.9); left: 13.5%; display: flex; align-items: center; gap: calc(var(--u) * 1.4); color: var(--ink); font-family: 'Microsoft YaHei', sans-serif; font-size: max(13px, calc(var(--u) * 1.42)); font-weight: 500; letter-spacing: 0.3em; white-space: nowrap; text-shadow: 0 0 12px color-mix(in srgb, var(--glow) 55%, transparent); }
.khala-slashes { color: color-mix(in srgb, var(--glow) 55%, transparent); font-family: var(--f-hud); font-style: italic; letter-spacing: 0.06em; }
.khala-tag-en { position: absolute; top: calc(100% + var(--u) * 5.1); left: 21.6%; color: var(--ink-dim); font-size: max(8.5px, calc(var(--u) * 0.66)); letter-spacing: 1.1em; opacity: 0; white-space: nowrap; transition: opacity 0.8s ease, letter-spacing 1.4s cubic-bezier(0.2, 0.7, 0.1, 1); }
.khala-tag-en.is-visible { opacity: 1; letter-spacing: 0.52em; }
.khala-terminal { top: 64.2%; left: 8.1%; color: var(--code); font-family: var(--f-mono); font-size: max(9.5px, calc(var(--u) * 0.68)); line-height: 1.75; text-shadow: 0 0 8px color-mix(in srgb, var(--code) 50%, transparent); white-space: pre; }
.khala-terminal > div { min-height: 1.75em; }
.khala-cursor { display: inline-block; width: 0.55em; height: 1em; margin-left: 0.35em; vertical-align: -0.12em; background: var(--code); animation: khala-blink 0.9s steps(1) infinite; }
@keyframes khala-blink { 50% { opacity: 0; } }
.khala-foot { bottom: 6.2%; left: 3.2%; color: var(--ink-dim); font-size: var(--hud-xs); letter-spacing: 0.16em; line-height: 1.55; opacity: 0; transition: opacity 0.6s ease; }
.khala-foot.is-visible { opacity: 1; }
.khala-foot span { display: block; min-height: 1.55em; }
.khala-foot-arrow { position: absolute; top: -0.35em; left: calc(100% + var(--u) * 0.6); width: calc(var(--u) * 3.3); height: 1px; background: var(--ink-faint); }
.khala-foot-arrow::after { position: absolute; top: -2px; right: 0; border: 2.5px solid transparent; border-left: 4px solid var(--ink-dim); border-right: 0; content: ''; }
.khala-corner { right: 3.4%; bottom: 6.6%; display: flex; align-items: center; gap: calc(var(--u) * 0.8); color: var(--ink-dim); font-size: var(--hud-xs); opacity: 0; transition: opacity 0.6s ease; }
.khala-corner.is-visible { opacity: 1; }
.khala-nav { position: absolute; z-index: 6; top: 5%; right: 3.4%; display: flex; align-items: center; gap: calc(var(--u) * 2); font-size: var(--hud-s); letter-spacing: 0.12em; }
.khala-nav a { color: var(--ink-dim); text-decoration: none; transition: color 0.2s ease; }
.khala-nav a:hover { color: var(--ink); }
.khala-nav-status { display: inline-flex; align-items: center; gap: 0.55em; padding: 0.6em 1em; border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); background: color-mix(in srgb, var(--accent) 8%, rgba(2, 5, 10, 0.45)); clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px); color: var(--accent) !important; }
.khala-nav-status:hover { background: color-mix(in srgb, var(--accent) 20%, rgba(2, 5, 10, 0.65)); color: var(--ink) !important; }
.khala-nav-status span { font-size: 1.15em; filter: drop-shadow(0 0 5px var(--accent)); }
.khala-nav-button { padding: 0.55em 1.25em; border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent); clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px); color: var(--ink) !important; background: color-mix(in srgb, var(--accent) 10%, transparent); }
.khala-dock { position: absolute; z-index: 6; top: 73%; left: 8.1%; display: grid; gap: calc(var(--u) * 1.1); justify-items: start; opacity: 0; transform: translateY(10px); pointer-events: none; animation: khala-dock-in 0.8s 5s forwards; }
@keyframes khala-dock-in { to { opacity: 1; transform: none; pointer-events: auto; } }
.khala-button { display: inline-flex; align-items: center; gap: 0.6em; padding: 0.85em 1.5em; font-family: var(--f-hud), sans-serif; font-size: max(13px, calc(var(--u) * 0.86)); font-weight: 600; letter-spacing: 0.08em; text-decoration: none; white-space: nowrap; clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px); transition: transform 0.2s ease, box-shadow 0.2s ease; }
.khala-button-primary { color: #03070d; background: linear-gradient(100deg, color-mix(in srgb, var(--accent) 92%, #fff), var(--accent)); box-shadow: 0 0 24px color-mix(in srgb, var(--accent) 35%, transparent); }
.khala-button-primary:hover { transform: translateY(-1px); box-shadow: 0 0 34px color-mix(in srgb, var(--accent) 55%, transparent); }
.khala-button-ghost { color: var(--ink); background: rgba(8, 14, 26, 0.55); box-shadow: inset 0 0 0 1px rgba(200, 215, 245, 0.22); }
.khala-button-ghost:hover { box-shadow: inset 0 0 0 1px var(--accent); }
.khala-endpoint { display: inline-flex; align-items: center; gap: calc(var(--u) * 0.9); padding: 0.55em 0.6em 0.55em 0.9em; border: 1px solid rgba(200, 215, 245, 0.16); background: rgba(3, 7, 14, 0.62); backdrop-filter: blur(6px); font-size: max(11px, calc(var(--u) * 0.72)); }
.khala-endpoint-label { color: var(--ink-faint); font-size: 0.78em; letter-spacing: 0.2em; }
.khala-endpoint code { color: var(--code); font-family: var(--f-mono); letter-spacing: 0.02em; user-select: all; }
.khala-endpoint button { padding: 0.35em 0.8em; border: 0; color: var(--ink-dim); background: rgba(200, 215, 245, 0.08); cursor: pointer; font: inherit; font-size: 0.85em; letter-spacing: 0.1em; }
.khala-controls { position: absolute; z-index: 5; bottom: 3.6%; left: 50%; display: flex; align-items: center; gap: calc(var(--u) * 1.4); padding-bottom: env(safe-area-inset-bottom, 0px); transform: translateX(-50%); }
.khala-arrow-button { display: grid; width: 30px; height: 30px; place-items: center; border: 1px solid rgba(200, 215, 245, 0.18); color: var(--ink-dim); background: none; cursor: pointer; transition: color 0.2s ease, border-color 0.2s ease; }
.khala-arrow-button:hover { border-color: var(--accent); color: var(--ink); }
.khala-arrow-button svg { width: 12px; height: 12px; }
.khala-pages { display: flex; gap: calc(var(--u) * 1.6); }
.khala-page { display: grid; min-width: max(84px, calc(var(--u) * 7.5)); gap: 6px; padding: 0; border: 0; color: var(--ink-faint); background: none; cursor: pointer; font: inherit; font-size: var(--hud-xs); letter-spacing: 0.18em; text-align: left; }
.khala-page.is-current { color: var(--ink); }
.khala-page b { margin-right: 0.6em; color: inherit; font-weight: 600; }
.khala-page i { display: block; height: 1px; overflow: hidden; background: rgba(200, 215, 245, 0.16); }
.khala-page i span { display: block; width: 100%; height: 100%; background: var(--accent); box-shadow: 0 0 6px var(--accent); transform: scaleX(0); transform-origin: left; transition: transform 0.4s ease; }
.khala-page.is-current i span { transform: scaleX(1); }
.khala-sound { border: 0; padding: 6px 0; color: var(--ink-faint); background: none; cursor: pointer; font: inherit; font-size: var(--hud-xs); letter-spacing: 0.18em; }
.khala-note { bottom: 2.4%; left: 3.2%; color: var(--ink-faint); font-family: var(--f-mono); font-size: 10px; letter-spacing: 0.08em; }
.khala-loader { position: absolute; z-index: 10; inset: 0; display: grid; place-content: center; gap: 12px; color: var(--ink-dim); background: var(--bg); font-size: 11px; letter-spacing: 0.3em; text-align: center; transition: opacity 0.8s ease, visibility 0.8s; }
.khala-loader.is-done { visibility: hidden; opacity: 0; }
.khala-loader-bar { width: 220px; height: 1px; background: rgba(200, 215, 245, 0.15); }
.khala-loader-bar i { display: block; height: 100%; background: var(--accent); box-shadow: 0 0 8px var(--accent); transition: width 0.3s ease; }
.khala-scroll-cue { position: absolute; z-index: 5; bottom: calc(var(--u) * 6.6); left: 50%; display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 0.5); opacity: 0; transform: translateX(-50%); transition: opacity 0.6s ease; }
.khala-scroll-cue.is-visible { opacity: 0.55; }
.khala-scroll-cue span { color: var(--ink-faint); font-family: var(--f-mono); font-size: var(--hud-xs); letter-spacing: 0.22em; }
.khala-scroll-cue i { width: 1px; height: calc(var(--u) * 1.7); background: linear-gradient(to bottom, var(--accent), transparent); animation: khala-cue-drop 2.4s ease-in-out infinite; }
@keyframes khala-cue-drop { 0%, 100% { opacity: 0.3; transform: scaleY(0.35); transform-origin: top; } 50% { opacity: 0.9; transform: scaleY(1); transform-origin: top; } }
.khala-iris { position: absolute; z-index: 2; top: 0; left: 0; width: 0; height: 0; pointer-events: none; opacity: 0; mix-blend-mode: screen; }
.khala-iris canvas { display: block; width: 100%; height: 100%; }
.khala-glint { position: absolute; z-index: 3; top: 0; left: 0; width: 10px; height: 10px; border-radius: 50%; opacity: 0; background: radial-gradient(circle, rgba(255, 255, 255, 0.95) 0 6%, var(--glow) 18%, transparent 60%); mix-blend-mode: screen; pointer-events: none; }
.khala-glint.is-flashing { animation: khala-glint 1.1s ease-out forwards; }
@keyframes khala-glint { 0% { opacity: 0; transform: scale(0.2); } 18% { opacity: 1; transform: scale(1.25); } 100% { opacity: 0; transform: scale(2.4); } }
.khala-page-body { position: relative; z-index: 7; border-top: 1px solid rgba(140, 165, 210, 0.14); background: var(--bg); color: var(--ink); font-family: 'Microsoft YaHei', sans-serif; }
.khala-page-body :deep(code) { padding: 1px 5px; border-radius: 2px; color: var(--code); background: rgba(69, 245, 156, 0.07); font-family: var(--f-mono); font-size: 11.5px; }
.khala-route-card { --route-color: #38d9c6; display: flex; flex-direction: column; gap: 18px; padding: clamp(20px, 2vw, 28px); border: 1px solid rgba(140, 165, 210, 0.14); border-radius: 4px; background: linear-gradient(180deg, color-mix(in srgb, var(--route-color) 7%, transparent), transparent 55%), rgba(9, 15, 27, 0.72); transition: transform 0.32s cubic-bezier(.2,.7,.3,1), border-color 0.32s ease, box-shadow 0.32s ease; }
.khala-route-card[data-route='deepseek'] { --route-color: #6ea8ff; }
.khala-route-card[data-route='claude'] { --route-color: #e2a06a; }
.khala-route-card:hover { border-color: color-mix(in srgb, var(--route-color) 45%, transparent); box-shadow: 0 18px 48px -24px color-mix(in srgb, var(--route-color) 55%, transparent); transform: translateY(-4px); }
.khala-route-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--route-color); box-shadow: 0 0 10px var(--route-color); }
.khala-code-block { position: relative; margin-bottom: 26px; overflow: hidden; border: 1px solid rgba(140, 165, 210, 0.16); border-radius: 4px; background: rgba(6, 11, 20, 0.85); }
.khala-code-block::after { position: absolute; top: 0; right: 0; left: 0; height: 1px; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--accent) 60%, transparent), transparent); content: ''; }
.khala-code-block pre { margin: 0; overflow-x: auto; padding: clamp(18px, 2vw, 26px); color: #c9d8ef; font-family: var(--f-mono); font-size: clamp(11.5px, 1vw, 13px); line-height: 1.95; white-space: pre; }
.khala-snippet-copy { position: absolute; z-index: 2; top: 10px; right: 10px; padding: 4px 10px; border: 1px solid rgba(140, 165, 210, 0.22); border-radius: 2px; color: var(--ink-dim); background: rgba(20, 30, 48, 0.9); cursor: pointer; font-family: var(--f-mono); font-size: 10.5px; letter-spacing: 0.08em; }
.khala-link { padding-bottom: 2px; border-bottom: 1px solid color-mix(in srgb, var(--accent) 35%, transparent); color: var(--accent); font-family: var(--f-mono); font-size: 12px; text-decoration: none; }
.khala-live { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font-family: var(--f-mono); font-size: 10.5px; letter-spacing: 0.08em; }
.khala-live i { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent); animation: khala-live-pulse 2.6s ease-in-out infinite; }
@keyframes khala-live-pulse { 50% { opacity: 0.35; } }

@media (max-aspect-ratio: 1/1), (max-width: 760px) {
  .khala-scroll { --u: 1.9vw; --hud-xs: 9px; --hud-s: 11px; }
  .khala-brand { top: calc(16px + env(safe-area-inset-top, 0px)); left: 16px; }
  .khala-brand-sub { top: calc(44px + env(safe-area-inset-top, 0px)); left: 16px; }
  .khala-nav { top: calc(12px + env(safe-area-inset-top, 0px)); right: 16px; gap: 14px; }
  .khala-nav a:not(.khala-nav-status):not(.khala-nav-button) { display: none; }
  .khala-title { top: auto; bottom: calc(232px + env(safe-area-inset-bottom, 0px)); left: 16px; }
  .khala-logo { font-size: min(13.5vw, 64px); }
  .khala-rail, .khala-status, .khala-right-column, .khala-mini-bar, .khala-foot, .khala-corner, .khala-terminal, .khala-note, .khala-glint, .khala-iris { display: none; }
  .khala-tag-cn { top: calc(100% + 16px); left: 2px; font-size: 14px; letter-spacing: 0.22em; }
  .khala-tag-en { top: calc(100% + 44px); left: 4px; font-size: 8.5px; }
  .khala-dock { right: 16px; bottom: calc(64px + env(safe-area-inset-bottom, 0px)); left: 16px; top: auto; justify-items: stretch; }
  .khala-cta { flex-wrap: nowrap; gap: 8px; }
  .khala-cta .khala-button { flex: 1; justify-content: center; padding: 0.9em 0.6em; font-size: 13px; letter-spacing: 0.02em; }
  .khala-endpoint { justify-content: space-between; font-size: 11px; }
  .khala-endpoint code { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .khala-controls { bottom: calc(18px + env(safe-area-inset-bottom, 0px)); width: calc(100% - 32px); justify-content: space-between; gap: 10px; }
  .khala-arrow-button { display: none; }
  .khala-pages { flex: 1; gap: 10px; }
  .khala-page { min-width: 0; flex: 1; }
  .khala-page-name { display: none; }
}

@media (max-width: 820px) { .khala-hero { min-height: 480px; } }
@media (prefers-reduced-motion: reduce) { .khala-scroll-cue i, .khala-live i, .khala-logo-sweep, .khala-cursor { animation: none; } }
</style>
