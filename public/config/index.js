/**
 * Hero 页面运行时配置。
 *
 * 可在部署后直接修改这里的展示数据、接口地址与动画时间参数。
 */
window.APP_CONFIG = {
  endpoint: 'https://api.aisove.top',
  ui: {
    brand: {
      name: 'SV API',
      lines: ['UNIFIED LLM GATEWAY', 'ONE KEY · ALL MODELS'],
      ruleSymbol: '+'
    },
    aria: {
      siteNavigation: '站点导航',
      characterNavigation: '角色切换',
      previousCharacter: '上一位',
      nextCharacter: '下一位'
    },
    navigation: {
      items: [
        { label: '模型与价格', href: '#routes' },
        { label: '可用渠道', href: '#routes' },
        { label: '接入教程', href: '#quick-start' },
        { label: 'AI 创作台', href: '#quick-start' }
      ],
      status: { label: '服务状态', href: '#status' },
      login: { label: '登录', href: '/docs' }
    },
    heroActions: {
      register: { label: '立即注册', href: '/docs' },
      models: {
        prefix: '查看',
        highlight: '支持的',
        suffix: '模型与价格',
        href: '#routes'
      }
    },
    endpointLabel: 'BASE URL',
    decorative: {
      slashes: '//////',
      statusIcon: '◈',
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
    note: 'SV API Sove · 统一大模型网关 · api.sove.online',
    loader: 'LOADING NEURAL ASSETS',
    scrollCue: 'SCROLL',
    routesSection: {
      eyebrow: 'CURRENT MODEL ROUTES',
      title: '先把连接跑稳，再按用途选模型',
      subtitle: 'SOVE PSIONIC LINK',
      description:
        'SV API不靠堆一串模型名吸引你。先用统一接口完成真实调用，再根据日常办公、编程、生图或复杂任务选择已开通模型。完整范围以控制台为准。',
      actionLabel: '查看可用模型 →',
      actionHref: '#quick-start'
    },
    quickStart: {
      eyebrow: 'QUICK START',
      title: '三条命令就能跑通',
      consoleLink: { label: '进入控制台 →', href: '/docs' },
      docsLink: { label: '完整接入文档 →', href: '#quick-start' }
    },
    footer: {
      brand: 'SV API Sove',
      description: '一个 Key 接入全部已开通模型',
      links: [
        { label: '模型广场', href: '#routes' },
        { label: '价格', href: '#routes' },
        { label: '接入文档', href: '#quick-start' },
        { label: '服务条款', href: '/docs' },
        { label: '隐私政策', href: '/docs' }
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
      term: ['connecting api.sove.online...', 'protocol openai-compatible / chat.completions', 'ready'],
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
      term: ['connecting api.sove.online...', 'protocol responses / chat.completions', 'ready'],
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
      term: ['connecting api.sove.online...', 'protocol anthropic-compatible / messages', 'ready'],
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
      id: 'deepseek',
      name: 'DeepSeek',
      tag: '深度思考',
      rows: [
        { label: '适合', value: '长文推理、代码理解、复杂任务拆解' },
        { label: '接入', value: '<code>DeepSeek</code> 及同族模型' },
        { label: '路线', value: '自有池直连 · 首字延迟优先' }
      ]
    },
    {
      id: 'chatgpt',
      name: 'GPT',
      tag: '全能对话',
      rows: [
        { label: '适合', value: '日常办公、通用问答、多轮协作' },
        { label: '接入', value: '<code>GPT</code> 高速稳定组' },
        { label: '路线', value: '多上游负载均衡 · 失败自动切换' }
      ]
    },
    {
      id: 'claude',
      name: 'Claude',
      tag: '深度协作',
      rows: [
        { label: '适合', value: '长文档处理、写作、结构化输出' },
        { label: '接入', value: 'Anthropic 兼容 <code>/v1/messages</code>' },
        { label: '路线', value: 'x-api-key 直传 · 原生协议' }
      ]
    }
  ],
  propsItems: [
    { index: '01', title: '快速优先', description: '减少等待，专注完成任务。首字延迟按分组单独观测，慢的路线会被自动挪走。' },
    { index: '02', title: '稳定优先', description: '持续维护可用线路与接入体验。上游异常时切换而不是报错，调用记录可回溯。' },
    { index: '03', title: 'OpenAI 兼容', description: '主流客户端可直接接入。改一个 Base URL 和 Key 就能用，不用改代码。' }
  ],
  quickSnippet: `Base URL: https://api.sove.online/v1
API Key:  在控制台创建的密钥
Model:    你所在分组可用的模型名

curl https://api.sove.online/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"YOUR_MODEL","messages":[{"role":"user","content":"你好"}],"stream":true}'`,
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
