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

        <main class="sove-hud">
          <div class="sove-brand" :class="{ 'is-visible': elapsed > 0.05 }">
            <span class="sove-emblem sove-site-glyph" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                <circle cx="12" cy="12" r="2.4" fill="currentColor" />
                <path d="M12 9.6V5.2M14.1 13.2l3.8 2.2M9.9 13.2l-3.8 2.2" stroke="currentColor" stroke-width="1.3" />
              </svg>
            </span>
            <span class="sove-brand-name">{{ heroConfig.ui.brand.name }}</span>
            <span class="sove-brand-rule"><i></i><b>{{ heroConfig.ui.brand.ruleSymbol }}</b></span>
          </div>
          <p class="sove-brand-sub">
            <span>{{ typed(heroConfig.ui.brand.lines[0], 0.35, 34) }}</span>
            <span>{{ typed(heroConfig.ui.brand.lines[1], 0.6, 34) }}</span>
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
            <p class="sove-tag-cn"><span class="sove-slashes">{{ heroConfig.ui.decorative.slashes }}</span><span class="sove-cn">{{ typed(activeCharacter.tagCn, 3.3, 30) }}</span></p>
            <p class="sove-tag-en" :class="{ 'is-visible': elapsed > 3.65 }">{{ activeCharacter.tagEn }}</p>
          </section>

          <div class="sove-terminal">
            <div>{{ typed(heroConfig.ui.decorative.terminalPrefix + activeCharacter.term[0], 3.55, 32) }}</div>
            <div>{{ typed(heroConfig.ui.decorative.terminalPrefix + activeCharacter.term[1], 4.1, 32) }}</div>
            <div>{{ typed(heroConfig.ui.decorative.terminalPrefix + activeCharacter.term[2], 4.9, 32) }}<span v-if="elapsed > 4.9" class="sove-cursor"></span></div>
          </div>

          <div class="sove-site-stats">
            <div class="sove-site-stat sove-site-stat-runtime">
              <span class="sove-site-stat-label">{{ heroConfig.ui.siteStats.runtimeLabel }}</span>
              <strong class="sove-site-stat-value">{{ runtimeDays }}<small>{{ heroConfig.ui.siteStats.daySuffix }}</small></strong>
            </div>
            <div class="sove-site-stat sove-site-stat-tokens">
              <span class="sove-site-stat-label">{{ heroConfig.ui.siteStats.tokenLabel }}</span>
              <strong class="sove-site-stat-value">{{ totalTokens }}</strong>
            </div>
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
            <span class="sove-slashes">{{ heroConfig.ui.decorative.slashes }}</span>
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

        <section class="sove-dock">
          <div class="sove-cta">
            <a :href="heroConfig.ui.heroActions.register.href" :target="heroConfig.ui.heroActions.register.target" class="sove-button sove-button-primary">{{ heroConfig.ui.heroActions.register.label }} <span aria-hidden="true">{{ heroConfig.ui.decorative.actionArrow }}</span></a>
            <a :href="heroConfig.ui.heroActions.models.href" :target="heroConfig.ui.heroActions.models.target" class="sove-button sove-button-ghost">{{ heroConfig.ui.heroActions.models.prefix }} <span>{{ heroConfig.ui.heroActions.models.highlight }}</span> {{ heroConfig.ui.heroActions.models.suffix }}</a>
          </div>
          <div class="sove-endpoint">
            <span class="sove-endpoint-label">{{ heroConfig.ui.endpointLabel }}</span>
            <code>{{ heroConfig.endpoint }}</code>
            <button type="button" @click="copyEndpoint">{{ copied ? heroConfig.ui.copy.done : heroConfig.ui.copy.idle }}</button>
          </div>
        </section>

        <nav
          class="sove-controls"
          :aria-label="heroConfig.ui.aria.characterNavigation"
          :style="{ '--page-progress': pageProgress }"
          @pointerenter="sceneController?.setHoverPaused(true)"
          @pointerleave="sceneController?.setHoverPaused(false)"
        >
          <button class="sove-arrow-button" type="button" :aria-label="heroConfig.ui.aria.previousCharacter" @click="changeCharacter(-1)"><svg viewBox="0 0 12 12"><path d="M8 1 3 6l5 5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></button>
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
          <button class="sove-arrow-button" type="button" :aria-label="heroConfig.ui.aria.nextCharacter" @click="changeCharacter(1)"><svg viewBox="0 0 12 12"><path d="m4 1 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></button>
          <button class="sove-sound" type="button" :aria-pressed="soundOn" @click="soundOn = !soundOn">{{ heroConfig.ui.sound.label }} <span>{{ soundOn ? heroConfig.ui.sound.on : heroConfig.ui.sound.off }}</span></button>
        </nav>
        <p class="sove-note">{{ heroConfig.ui.note }}</p>

        <div class="sove-loader" :class="{ 'is-done': isLoaded }">
          <div>{{ heroConfig.ui.loader }} <span>{{ loadPercent }}{{ heroConfig.ui.decorative.percentSuffix }}</span></div>
          <div class="sove-loader-bar" :style="{ '--load-progress': `${loadPercent}%` }"><i></i></div>
        </div>
        <div class="sove-scroll-cue" :class="{ 'is-visible': isLoaded }" aria-hidden="true"><span>{{ heroConfig.ui.scrollCue }}</span><i></i></div>
      </div>
    </section>

    <div class="sove-page-body">
      <section id="routes" class="sove-content-section sove-routes-section">
        <header class="sove-section-heading"><span class="sove-section-rule"></span><span class="sove-section-eyebrow">{{ heroConfig.ui.routesSection.eyebrow }}</span></header>
        <h2 class="sove-section-title">{{ heroConfig.ui.routesSection.title }}</h2>
        <p class="sove-section-subtitle">{{ heroConfig.ui.routesSection.subtitle }}</p>
        <p class="sove-section-description">{{ heroConfig.ui.routesSection.description }}</p>
        <div class="sove-routes-grid">
          <article v-for="route in routes" :key="route.id" class="sove-route-card" :data-route="route.id">
            <header class="sove-route-header"><span class="sove-route-dot"></span><h3 class="sove-route-name">{{ route.name }}</h3><span class="sove-route-tag">{{ route.tag }}</span></header>
            <dl class="sove-route-details"><template v-for="row in route.rows" :key="row.label"><dt class="sove-route-label">{{ row.label }}</dt><dd class="sove-route-value" v-html="row.value"></dd></template></dl>
            <a :href="heroConfig.ui.routesSection.action.href" :target="heroConfig.ui.routesSection.action.target" class="sove-route-action">{{ heroConfig.ui.routesSection.action.label }}</a>
          </article>
        </div>
      </section>

      <footer class="sove-footer">
        <div class="sove-footer-brand"><span class="sove-footer-name">{{ heroConfig.ui.footer.brand }}</span><span class="sove-footer-description">{{ heroConfig.ui.footer.description }}</span></div>
        <nav class="sove-footer-nav"><a v-for="item in heroConfig.ui.footer.links" :key="item.label" :href="item.href" :target="item.target" class="sove-footer-link">{{ item.label }}</a></nav>
        <div class="sove-footer-meta"><span class="sove-live"><i></i> {{ heroConfig.ui.footer.status }}</span><span class="sove-footer-copyright">{{ heroConfig.ui.footer.copyright }}</span></div>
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
import { createHeroScene } from '@/utils/hero-scene.js'

const assetMap = {
  'deepseek-render': deepseekRender,
  'deepseek-wire': deepseekWire,
  'deepseek-closed': deepseekClosed,
  'chatgpt-render': chatgptRender,
  'chatgpt-wire': chatgptWire,
  'chatgpt-closed': chatgptClosed,
  'claude-render': claudeRender,
  'claude-wire': claudeWire,
  'claude-closed': claudeClosed,
}

const heroConfig = window.APP_CONFIG
const characters = heroConfig.characters.map((character) => ({
  ...character,
  assets: Object.fromEntries(
    Object.entries(character.assetKeys).map(([key, assetKey]) => [key, assetMap[assetKey]]),
  ),
}))
const routes = heroConfig.routes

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
const totalTokens = ref('0')
const runtimeDays = ref('0')
const soundOn = ref(false)
const glintVisible = ref(false)
const activeCharacter = computed(() => characters[currentIndex.value])
const statusTimes = heroConfig.statusTimes
const rightStatusTimes = heroConfig.rightStatusTimes
const titleClasses = computed(() => ({
  'is-orbit': elapsed.value >= heroConfig.titleThresholds.orbit,
  'is-rail': elapsed.value >= heroConfig.titleThresholds.rail,
  'is-drawn': elapsed.value >= heroConfig.titleThresholds.drawn,
  'is-filled': elapsed.value >= heroConfig.titleThresholds.filled,
  'is-shining': elapsed.value >= heroConfig.titleThresholds.shining,
}))
let sceneController = null

/**
 * 获取当前本地日期，作为用量统计接口的结束日期。
 *
 * @returns {string} YYYY-MM-DD 格式的当前日期。
 */
function getTodayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return [year, month, day].join('-')
}

/**
 * 计算网站从建站日期到当前日期经过的完整天数。
 *
 * @returns {string} 用于页面展示的运行天数。
 */
function getRuntimeDays() {
  const startDate = new Date(heroConfig.siteStats.startDate + 'T00:00:00')
  const millisecondsPerDay = 1000 * 60 * 60 * 24
  const days = Math.floor((Date.now() - startDate.getTime()) / millisecondsPerDay)

  return String(Math.max(days, 0))
}

/**
 * 从公开用量接口获取建站日至今的 Token 总量。
 *
 * @returns {Promise<string>} 用于页面展示的格式化 Token 总量。
 * @throws {Error} 当请求失败、接口返回失败或数据格式无效时抛出异常。
 */
async function getTotalTokens() {
  const url = new URL(heroConfig.siteStats.tokenUsageApi)
  url.search = new URLSearchParams({
    start_date: heroConfig.siteStats.startDate,
    end_date: getTodayDate(),
  })

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Usage API request failed with status ' + response.status)
  }

  const result = await response.json()
  if (!result.success) {
    throw new Error(result.message || 'Usage API returned an error')
  }

  const value = Number(result.data?.total_tokens)
  const tokenUsageBase = Number(heroConfig.siteStats.tokenUsageBase ?? 0)
  if (!Number.isFinite(value)) {
    throw new Error('Usage API returned an invalid total_tokens value')
  }
  if (!Number.isFinite(tokenUsageBase)) {
    throw new Error('Usage API configuration has an invalid tokenUsageBase value')
  }

  return (value + tokenUsageBase).toLocaleString('en-US')
}

function typed(text, startAt, charactersPerSecond) {
  const count = Math.max(0, Math.min(text.length, Math.floor((elapsed.value - startAt) * charactersPerSecond)))
  return text.slice(0, count)
}

function updateOrbit(time) {
  const path = orbitPathRef.value
  const comet = cometRef.value
  if (!path || !comet) return
  const length = path.getTotalLength()
  const amount = Math.max(0, Math.min(1, (time - heroConfig.titleThresholds.orbit) / heroConfig.orbitDuration))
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
  await navigator.clipboard?.writeText(heroConfig.endpoint)
  copied.value = true
  window.setTimeout(() => { copied.value = false }, 1400)
}


onMounted(() => {
  runtimeDays.value = getRuntimeDays()
  void getTotalTokens()
    .then((value) => { totalTokens.value = value })
    .catch((error) => { console.warn('[Hero] Failed to load token usage.', error) })

  if (!appRef.value || !bokehCanvasRef.value || !portraitCanvasRef.value || !irisRef.value || !glintRef.value) return
  sceneController = createHeroScene({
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
