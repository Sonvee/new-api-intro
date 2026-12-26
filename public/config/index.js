const BASE_URL = 'ai.aisove.top'

/**
 * Hero 页面运行时配置。
 *
 * 可在部署后直接修改这里的展示数据、接口地址与动画时间参数。
 */
window.APP_CONFIG = {
  endpoint: `https://${BASE_URL}`,
  siteStats: {
    startDate: '2026-07-01',
    tokenUsageBase: 0,
    tokenUsageApi: `https://${BASE_URL}/api/public/usage/tokens`
  },
  ui: {
    brand: {
      name: 'SV API',
      lines: ['UNIFIED LLM GATEWAY', 'ONE KEY · ALL MODELS'],
      ruleSymbol: '+'
    },
    aria: {
      characterNavigation: '角色切换',
      previousCharacter: '上一位',
      nextCharacter: '下一位'
    },
    heroActions: {
      register: { label: '控制台', href: `https://${BASE_URL}/dashboard`, target: '_top' },
      models: {
        prefix: '查看',
        highlight: '模型',
        suffix: '广场',
        href: `https://${BASE_URL}/pricing`,
        target: '_top'
      }
    },
    endpointLabel: 'BASE URL',
    siteStats: {
      runtimeLabel: '本站已稳定运行',
      tokenLabel: '已服务 Token',
      daySuffix: '天'
    },
    decorative: {
      slashes: '//////',
      terminalPrefix: '> ',
      actionArrow: '→',
      percentSuffix: '%'
    },
    copy: {
      idle: '复制',
      done: '已复制'
    },
    sound: {
      label: 'SOUND',
      on: 'ON',
      off: 'OFF'
    },
    note: `SV API · 统一大模型网关 · ${BASE_URL}`,
    loader: 'LOADING NEURAL ASSETS',
    scrollCue: 'SCROLL',
    routesSection: {
      eyebrow: 'CURRENT MODEL ROUTES',
      title: '统一 API 网关，海量 AI 模型',
      subtitle: 'SOVE PSIONIC LINK',
      description: '通过统一、标准的接口协议接入海量模型。承载 AI 应用，高效管理数字资产，连接未来。',
      action: { label: '查看可用模型 →', href: `https://${BASE_URL}/pricing`, target: '_top' }
    },
    footer: {
      brand: 'SV API',
      description: '统一大模型网关',
      links: [
        { label: '模型广场', href: `https://${BASE_URL}/pricing`, target: '_top' },
        { label: '接入文档', href: `https://blog.sove.top`, target: '_blank' },
        { label: '画布工作台', href: `https://canvas.aisove.top`, target: '_blank' }
      ],
      status: 'API 服务正常',
      copyright: '© 2026 SV API'
    }
  },
  characters: [
    {
      id: 'deepseek',
      name: 'DeepSeek',
      pagerName: 'DEEPSEEK',
      sub: ['AI ASSISTANT', 'FOR A BETTER TOMORROW'],
      list: ['ANALYSIS', 'THINKING', 'SEARCHING', 'GENERATING', 'SOLVING'],
      rlist: ['MORE', 'INTELLIGENT', 'MORE', 'CREATIVE'],
      tagCn: '欢迎来到专业工作模式',
      tagEn: 'PROFESSIONAL WORK MODE',
      term: [`connecting ${BASE_URL}...`, 'protocol openai-compatible / chat.completions', 'ready'],
      foot: ['YOUR AI COMPANION', 'FOR A SMARTER FUTURE'],
      colors: {
        accent: '#38d9c6',
        code: '#45f59c',
        glow: '#6ea8ff',
        chromeTop: '#ffffff',
        chromeMid: '#9fb0d9',
        bokeh: ['#3b6dff', '#56a0ff', '#2b4fd1', '#38d9c6']
      },
      assetKeys: {
        render: 'deepseek-render',
        wire: 'deepseek-wire',
        closed: 'deepseek-closed'
      }
    },
    {
      id: 'chatgpt',
      name: 'ChatGPT',
      pagerName: 'CHATGPT',
      sub: ['AI ASSISTANT', 'FOR EVERYONE, EVERYWHERE'],
      list: ['CHATTING', 'REASONING', 'CODING', 'DRAWING', 'BROWSING'],
      rlist: ['MORE', 'HELPFUL', 'MORE', 'VERSATILE'],
      tagCn: '欢迎来到全能对话模式',
      tagEn: 'UNIVERSAL CHAT MODE',
      term: [`connecting ${BASE_URL}...`, 'protocol responses / chat.completions', 'ready'],
      foot: ['ASK ANYTHING', 'CREATE ANYTHING'],
      colors: {
        accent: '#22d3a6',
        code: '#5ff5cf',
        glow: '#7fe8d2',
        chromeTop: '#ffffff',
        chromeMid: '#a3c7bf',
        bokeh: ['#1fbf95', '#5fe0c4', '#9fd8cf', '#e6f2ef']
      },
      assetKeys: {
        render: 'chatgpt-render',
        wire: 'chatgpt-wire',
        closed: 'chatgpt-closed'
      }
    },
    {
      id: 'claude',
      name: 'Claude',
      pagerName: 'CLAUDE',
      sub: ['AI ASSISTANT', 'HELPFUL · HONEST · HARMLESS'],
      list: ['READING', 'WRITING', 'CODING', 'REASONING', 'REFLECTING'],
      rlist: ['MORE', 'THOUGHTFUL', 'MORE', 'CAREFUL'],
      tagCn: '欢迎来到深度协作模式',
      tagEn: 'THOUGHTFUL COLLABORATION MODE',
      term: [`connecting ${BASE_URL}...`, 'protocol anthropic-compatible / messages', 'ready'],
      foot: ['YOUR THINKING PARTNER', 'FOR A KINDER FUTURE'],
      colors: {
        accent: '#f0915f',
        code: '#ffc27a',
        glow: '#ffab73',
        chromeTop: '#fffaf4',
        chromeMid: '#d9b49a',
        bokeh: ['#ff9a4d', '#ffc06b', '#d9603a', '#ffd9a8']
      },
      assetKeys: {
        render: 'claude-render',
        wire: 'claude-wire',
        closed: 'claude-closed'
      }
    }
  ],
  routes: [
    {
      id: 'image',
      name: 'AI 生图',
      tag: '图像创作',
      rows: [
        { label: '适合', value: '海报设计、插画创作、电商配图、风格探索' },
        { label: '接入', value: '<code>文生图</code> / <code>图生图</code> 模型，OpenAI 兼容接口' },
        { label: '路线', value: '多模型聚合 · 高清出图 · 风格丰富' }
      ]
    },
    {
      id: 'agent',
      name: 'Agent 模式',
      tag: '智能体',
      rows: [
        { label: '适合', value: '多步骤任务、工具调用、自动化工作流、复杂任务执行' },
        { label: '接入', value: '支持 <code>Codex</code> / <code>Claude Code</code> / <code>WorkBuddy</code> 等' },
        { label: '路线', value: '任务规划 · 工具调用 · 自动执行' }
      ]
    },
    {
      id: 'video',
      name: '视频画布',
      tag: '视频创作',
      rows: [
        { label: '适合', value: '分镜脚本、短视频生成、镜头编辑、批量出片' },
        { label: '接入', value: '视频生成模型 + <code>画布式工作流</code>' },
        { label: '路线', value: '分镜到成片 · 多镜头编辑 · 高效出片' }
      ]
    }
  ],
  statusTimes: [0.5, 0.85, 1.2, 1.55, 1.9],
  rightStatusTimes: [0.75, 1.05, 1.35, 1.65],
  titleThresholds: {
    orbit: 1.6,
    rail: 2.2,
    drawn: 2.5,
    filled: 3,
    shining: 3.9
  },
  orbitDuration: 1.3
}
