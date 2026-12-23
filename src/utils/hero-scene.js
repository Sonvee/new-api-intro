import { Bokeh } from './bokeh.js'
import { IrisFx } from './iris.js'
import { PortraitRenderer } from './portrait.js'

const TIMELINE = {
  draw: [0.1, 2.1],
  material: [2, 3.1],
  linger: [3, 4.3],
  eye: [3.2, 4.45],
  iris: 4.2,
  lift: [4.5, 6.1],
  orbit: [1.6, 2.9],
  introEnd: 6.3,
  duration: 13,
  transitionOut: 0.75,
}

const SCENE_DATA = {
  deepseek: {
    irisFx: 'matrix',
    wire: [0.42, 0.66, 1],
    closedRect: [0.7135, 0.15, 0.28, 0.3],
    eye: { cx: 0.8535, cy: 0.3, rx: 0.102, ry: 0.104 },
    lid: { xo: 0.765, yo: 0.3, xi: 0.915, yi: 0.345, hc: -0.011, ho: 0.066, crease: 0.225, lash: 0.03 },
    iris: { cx: 0.8574, cy: 0.3021, r: 0.066 },
    face: { cx: 0.88, cy: 0.42 },
    focus: { x: 0.8, y: 0.36 },
  },
  chatgpt: {
    irisFx: 'rings',
    wire: [0.45, 0.98, 0.86],
    closedRect: [0.6913, 0.184, 0.28, 0.3],
    eye: { cx: 0.8313, cy: 0.334, rx: 0.102, ry: 0.104 },
    lid: { xo: 0.765, yo: 0.315, xi: 0.893, yi: 0.375, hc: -0.012, ho: 0.072, crease: 0.262, lash: 0.028 },
    iris: { cx: 0.8344, cy: 0.3201, r: 0.0625 },
    face: { cx: 0.88, cy: 0.45 },
    focus: { x: 0.79, y: 0.38 },
  },
  claude: {
    irisFx: 'star',
    wire: [1, 0.68, 0.42],
    closedRect: [0.7018, 0.1313, 0.28, 0.3],
    eye: { cx: 0.8418, cy: 0.2813, rx: 0.102, ry: 0.104 },
    lid: { xo: 0.76, yo: 0.29, xi: 0.912, yi: 0.305, hc: -0.032, ho: 0.073, crease: 0.2, lash: 0.028 },
    iris: { cx: 0.8477, cy: 0.2847, r: 0.066 },
    face: { cx: 0.88, cy: 0.42 },
    focus: { x: 0.8, y: 0.34 },
  },
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

function progress(value, start, end) {
  return clamp01((value - start) / (end - start))
}

function smooth(start, end, value) {
  const amount = clamp01((value - start) / (end - start))
  return amount * amount * (3 - 2 * amount)
}

function easeInOut(value) {
  return value < 0.5 ? 4 * value * value * value : 1 - ((-2 * value + 2) ** 3) / 2
}

function easeOut(value) {
  return 1 - (1 - value) ** 3
}

function easeIn(value) {
  return value ** 3
}

function headWarp(u, v, aspect, lift) {
  const weight = smooth(0.3, 0.8, u) * smooth(1.02, 0.8, v)
  const angle = 0.0165 * lift
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const dx = (u - 0.95) * aspect
  const dy = v - 1.35
  const rotatedX = (cosine * dx + sine * dy) / aspect + 0.95
  const rotatedY = -sine * dx + cosine * dy + 1.35 + 0.0135 * lift
  return [u + (rotatedX - u) * weight, v + (rotatedY - v) * weight]
}

function screenPosition(u, v, aspect, lift) {
  let x = u
  let y = v
  for (let index = 0; index < 3; index += 1) {
    const [warpedX, warpedY] = headWarp(x, y, aspect, lift)
    x += u - warpedX
    y += v - warpedY
  }
  return [x, y]
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`无法加载 ${source}`))
    image.src = source
  })
}

function computeRect(character, width, height, zoom) {
  const data = SCENE_DATA[character.id]
  const aspectRatio = 16 / 9
  let imageWidth
  let imageHeight
  let x
  let y

  if (width / height >= 1) {
    const scale = Math.max(width / aspectRatio, height)
    imageWidth = scale * aspectRatio
    imageHeight = scale
    x = (width - imageWidth) * 0.92
    y = (height - imageHeight) * 0.38
  } else {
    imageWidth = Math.max(width / 0.42, height * 0.56 * aspectRatio)
    imageHeight = imageWidth / aspectRatio
    if (imageHeight > height) {
      imageHeight = height
      imageWidth = height * aspectRatio
    }
    x = Math.min(0, Math.max(width - imageWidth, width * 0.5 - data.focus.x * imageWidth))
    y = imageHeight >= height ? 0 : Math.min(height * 0.03, height - imageHeight)
  }

  const eyeX = x + data.iris.cx * imageWidth
  const eyeY = y + data.iris.cy * imageHeight
  return {
    x: eyeX - (eyeX - x) * zoom,
    y: eyeY - (eyeY - y) * zoom,
    w: imageWidth * zoom,
    h: imageHeight * zoom,
  }
}

/**
 * 创建 Hero 页的 Canvas 场景与角色轮播控制器。
 * @param {object} options 场景所需的元素、角色数据与回调
 * @param {HTMLElement} options.app 场景容器
 * @param {HTMLCanvasElement} options.bokehCanvas 背景粒子画布
 * @param {HTMLCanvasElement} options.portraitCanvas 人物画布
 * @param {HTMLElement} options.irisElement 瞳孔画布的容器
 * @param {HTMLElement} options.glintElement 眼部闪光元素
 * @param {{id: string, colors: {bokeh: string[], code: string}, assets: {render: string, wire: string, closed: string}}[]} options.characters 角色及其纹理和配色
 * @param {function(number): void} options.onIndexChange 切换后接收当前角色索引
 * @param {function(number, number): void} options.onTimeChange 接收当前角色的时间（秒）和轮播进度（0 到 1）
 * @param {function(number): void} options.onLoadProgress 接收纹理加载百分比（0 到 100）
 * @param {function(): void} options.onLoaded 所有角色纹理加载后调用
 */
export function createHeroScene(options) {
  const {
    app,
    bokehCanvas,
    portraitCanvas,
    irisElement,
    glintElement,
    characters,
    onIndexChange,
    onTimeChange,
    onLoadProgress,
    onLoaded,
  } = options

  const imageCache = new Map()
  const bokeh = new Bokeh(bokehCanvas)
  const iris = new IrisFx(irisElement)
  let renderer = null
  try {
    renderer = new PortraitRenderer(portraitCanvas)
  } catch (error) {
    console.warn('[hero] WebGL portrait renderer unavailable', error)
  }

  let animationFrame = 0
  let phase = 'intro'
  let hoverPaused = false
  let index = 0
  let targetIndex = 0
  let sceneTime = 0
  let timelineTime = 0
  let transitionTime = 0
  let blinkAt = 99
  let lastFrameAt = 0
  let width = 1
  let height = 1
  let dpr = 1
  let glintFired = false

  function resize() {
    width = app.clientWidth
    height = app.clientHeight
    dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    bokeh.resize(width, height, dpr)
    renderer?.resize(width, height, dpr)
  }

  function applyCharacter(character) {
    const data = SCENE_DATA[character.id]
    bokeh.setPalette(character.colors.bokeh)
    iris.setStyle(data.irisFx, character.colors.code)
    blinkAt = TIMELINE.introEnd + 1.6 + Math.random() * 1.5
    glintFired = false
    glintElement.classList.remove('is-flashing')
  }

  function enterTarget() {
    index = targetIndex
    phase = 'intro'
    timelineTime = 0
    transitionTime = 0
    glintFired = false
    onIndexChange(index)
    applyCharacter(characters[index])
  }

  function goTo(nextIndex) {
    targetIndex = ((nextIndex % characters.length) + characters.length) % characters.length
    if (targetIndex === index && phase !== 'out') return
    if (phase !== 'out') {
      phase = 'out'
      transitionTime = 0
    }
  }

  function draw(now) {
    const deltaTime = Math.min(0.05, Math.max(0, (now - lastFrameAt) / 1000))
    lastFrameAt = now
    sceneTime += deltaTime

    if (phase === 'out') {
      transitionTime += deltaTime
      if (transitionTime >= TIMELINE.transitionOut) enterTarget()
    } else {
      if (!(hoverPaused && timelineTime >= TIMELINE.introEnd && timelineTime < TIMELINE.duration - 0.05)) {
        timelineTime += deltaTime
      }
      if (timelineTime >= TIMELINE.introEnd) phase = 'hold'
      if (timelineTime >= TIMELINE.duration) goTo(index + 1)
      if (timelineTime > blinkAt + 0.4) blinkAt = timelineTime + 3.8 + Math.random() * 3.2
    }

    const character = characters[index]
    const data = SCENE_DATA[character.id]
    const zoom = 1 + 0.05 * easeOut(Math.min(1, timelineTime / TIMELINE.duration)) + (phase === 'out' ? 0.02 * transitionTime : 0)
    const rect = computeRect(character, width, height, zoom)
    const transitionProgress = phase === 'out' ? clamp01(transitionTime / TIMELINE.transitionOut) : 0
    const materialBurst = Math.exp(-(((timelineTime - (TIMELINE.material[0] + 0.08)) / 0.07) ** 2)) * 0.35
    const delta = timelineTime - blinkAt
    const blink = delta < 0 || delta > 0.36 ? 1 : delta < 0.11 ? 1 - easeIn(delta / 0.11) : easeOut((delta - 0.11) / 0.25)
    const eye = easeInOut(progress(timelineTime, TIMELINE.eye[0], TIMELINE.eye[1])) * blink
    const lift = easeInOut(progress(timelineTime, TIMELINE.lift[0], TIMELINE.lift[1]))
      + Math.sin((timelineTime - TIMELINE.lift[1]) * 1.3) * 0.09 * progress(timelineTime, TIMELINE.lift[1] - 0.6, TIMELINE.lift[1] + 1.2)
    const state = {
      time: sceneTime,
      draw: easeInOut(progress(timelineTime, TIMELINE.draw[0], TIMELINE.draw[1])),
      mat: easeInOut(progress(timelineTime, TIMELINE.material[0], TIMELINE.material[1])),
      linger: 1 - progress(timelineTime, TIMELINE.linger[0], TIMELINE.linger[1]),
      eye,
      lift,
      holo: progress(timelineTime, 4.2, 5.2),
      fade: 1 - transitionProgress ** 2,
      edgeB: width / height < 1 && rect.h < height * 0.98 ? 1 : 0,
      glitch: Math.max(materialBurst, phase === 'out' ? Math.sin(Math.PI * Math.min(1, transitionProgress * 1.15)) : 0),
    }

    renderer?.render({ ...character, ...data, colors: { ...character.colors, wire: data.wire } }, rect, state)
    bokeh.draw(deltaTime, sceneTime, 0.55 + 0.45 * state.draw)

    const [screenU, screenV] = screenPosition(data.iris.cx, data.iris.cy, rect.w / rect.h, lift)
    const irisX = rect.x + screenU * rect.w
    const irisY = rect.y + screenV * rect.h
    const irisRadius = data.iris.r * rect.h
    iris.place(irisX, irisY, irisRadius, dpr)
    const irisVisibility = progress(timelineTime, TIMELINE.iris, TIMELINE.iris + 0.9) * smooth(0.82, 1, eye) * (phase === 'out' ? 0 : 1)
    irisElement.style.opacity = (0.62 * irisVisibility).toFixed(3)
    if (irisVisibility > 0) iris.draw(deltaTime, sceneTime)

    const glintSize = irisRadius * 3.2
    glintElement.style.transform = `translate(${irisX - glintSize / 2}px, ${irisY - glintSize / 2}px)`
    glintElement.style.width = `${glintSize}px`
    glintElement.style.height = `${glintSize}px`
    if (!glintFired && timelineTime >= TIMELINE.eye[1] - 0.35) {
      glintFired = true
      glintElement.classList.remove('is-flashing')
      void glintElement.offsetWidth
      glintElement.classList.add('is-flashing')
    }

    const pageProgress = phase === 'out' ? 1 : clamp01(timelineTime / TIMELINE.duration)
    onTimeChange(timelineTime, pageProgress)
    animationFrame = window.requestAnimationFrame(draw)
  }

  /** Loads all character textures and starts the frame loop. */
  async function start() {
    const sources = characters.flatMap((character) => Object.values(character.assets))
    let loaded = 0
    await Promise.all(sources.map(async (source) => {
      imageCache.set(source, await loadImage(source))
      loaded += 1
      onLoadProgress(Math.round((loaded / sources.length) * 100))
    }))

    characters.forEach((character) => {
      const render = imageCache.get(character.assets.render)
      const closed = imageCache.get(character.assets.closed)
      const wire = imageCache.get(character.assets.wire)
      if (render && closed && wire) renderer?.addCharacter(character.id, { render, closed, wire })
    })

    resize()
    applyCharacter(characters[index])
    onLoaded()
    lastFrameAt = performance.now()
    animationFrame = window.requestAnimationFrame(draw)
  }

  /** Starts a transition to a character tab. */
  function selectCharacter(nextIndex) {
    goTo(nextIndex)
  }

  return {
    start,
    resize,
    selectCharacter,
    /**
     * 鼠标停在轮播控件上时，暂停已完成入场的角色倒计时。
     * @param {boolean} paused 是否暂停
     */
    setHoverPaused(paused) {
      hoverPaused = paused
    },
    dispose() {
      window.cancelAnimationFrame(animationFrame)
    },
  }
}
