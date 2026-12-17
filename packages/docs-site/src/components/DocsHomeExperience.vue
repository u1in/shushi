<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vuepress/client'
import { shushi } from '@u1in/shushi-core'
import { skillInstallPrompt } from '@u1in/shushi-skill/install-prompt'
import { docScenarios } from '../navigation'

const resultHost = ref<HTMLElement>()
const stageHost = ref<HTMLElement>()
type InstallMethod = 'katex' | 'latex' | 'npm' | 'skill'
type CopySection = 'install' | 'usage'
type InstallCopyState = CopySection | 'failed' | null
type CopyTimer = { id?: number }
type InstallGuideLink = {
  label: string
  link: string
  external?: boolean
}
type InstallGuide = {
  label: string
  install: string
  usage: string
  installHint: string
  usageHint: string
  links: InstallGuideLink[]
}

const activeInstallMethod = ref<InstallMethod>('katex')
const copiedInstallSection = ref<InstallCopyState>(null)
let stageResizeObserver: ResizeObserver | undefined
const copiedInstallTimer: CopyTimer = {}

const toHref = (link: string, external = false): string => {
  if (external) return link
  if (link.endsWith('/')) return withBase(link)
  return withBase(`${encodeURI(link)}.html`)
}

const installGuides: Record<InstallMethod, InstallGuide> = {
  katex: {
    label: 'KaTeX',
    install: 'npm install katex @u1in/shushi-core',
    usage: `import katex from 'katex'
import { createKatexMacros } from '@u1in/shushi-core'

const macros = createKatexMacros()
katex.render(String.raw\`\\Shushi{356+278}\`, document.querySelector('#result'), {
  macros,
  displayMode: true,
})`,
    installHint: '在已有 KaTeX 的网页或 Node.js 项目中安装核心包与 KaTeX。',
    usageHint: '把 createKatexMacros() 传给 KaTeX 的 macros 选项，即可在公式里使用 \\Shushi。',
    links: [
      { label: 'KaTeX 教程', link: '/katex' },
      { label: 'KaTeX 宏命令参考', link: '/reference/katex-commands' },
    ],
  },
  latex: {
    label: 'LaTeX',
    install: '下载 shushi.sty，放到主 .tex 文件旁或上传到 Overleaf 项目',
    usage: String.raw`\usepackage{shushi}
\Shushi{356+278}`,
    installHint: 'LaTeX 2022-06-01 或更新版本，支持 pdfLaTeX、XeLaTeX、LuaLaTeX。',
    usageHint: '在导言区加载宏包后，正文直接输入算式或分号行最简宏。',
    links: [
      { label: '原生 LaTeX 教程', link: '/latex' },
      { label: '原生 LaTeX 宏包参考', link: '/reference/latex-package' },
    ],
  },
  npm: {
    label: 'Npm',
    install: 'npm install @u1in/shushi-core',
    usage: `import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

shushi('356 + 278', {
  renderMode: 'div',
  el: document.querySelector('#result'),
})`,
    installHint: '在前端或 Node.js 项目中安装统一入口 @u1in/shushi-core。',
    usageHint: '需要过程数据、播放或细粒度控制时，从 shushi 或 shushiCore 开始。',
    links: [
      { label: '网页与 Node.js 教程', link: '/tutorials/web-api' },
      { label: 'shushi API 参考', link: '/technical/api/shushi' },
    ],
  },
  skill: {
    label: 'Skill',
    install: skillInstallPrompt,
    usage: '$u1in-shushi 请开始交互式竖式实现。',
    installHint: '把这句话复制到你的 Agent 对话。',
    usageHint: '在 Agent 对话中调用 Skill，按提示确认运算与输出方式。',
    links: [
      {
        label: 'Skill 发布目录',
        link: 'https://github.com/u1in/shushi/tree/skill-release/skills/u1in-shushi',
        external: true,
      },
    ],
  },
}

const activeInstallGuide = computed(() => installGuides[activeInstallMethod.value])

/** Hero demo 唯一使用这一份表达式；输入变化后直接调用 shushi 更新竖式。 */
const heroExpression = ref('356 + 278')
const heroExpressionError = ref('')

/** 复制文本；Clipboard API 不可用时回退到浏览器原生复制能力。 */
const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      textarea.remove()
      if (!copied) throw new Error('Copy command failed')
    }
    return true
  } catch {
    return false
  }
}

const copyInstallGuide = async (section: CopySection): Promise<void> => {
  const copied = await copyText(activeInstallGuide.value[section])
  // 安装 Tab 只有一个共享提示状态，切换方式时不会留下错误的成功提示。
  copiedInstallSection.value = copied ? section : 'failed'
  if (copiedInstallTimer.id) window.clearTimeout(copiedInstallTimer.id)
  copiedInstallTimer.id = window.setTimeout(() => {
    copiedInstallSection.value = null
  }, 1800)
}

/** 默认主题的 hero 不属于 Markdown 内容树，挂载后将 demo 节点移入 hero，避免依赖 Teleport 初始化时序。 */
const moveDemoToHero = (): void => {
  const host = resultHost.value
  const hero = document.querySelector<HTMLElement>('.vp-hero')
  if (!host || !hero || host.parentElement === hero) return
  hero.appendChild(host)
}

/** 只替换 demo 舞台内容；表达式暂时不合法时保留上一次结果，避免输入过程中画布闪空。 */
const renderHeroDemo = (): void => {
  if (!stageHost.value) return

  try {
    const frame = document.createElement('div')
    frame.className = 'docs-home-grid-stage-frame'
    // 直接让 shushi 负责计算、布局、编译和 DOM 渲染，首页不再维护第二套宏输入链路。
    const { rendered: stage } = shushi(heroExpression.value, {
      renderMode: 'div',
      el: frame,
    })
    stage.classList.add('docs-home-grid-stage')
    stageHost.value.replaceChildren(frame)
    resizeHeroDemo()
    heroExpressionError.value = ''
  } catch (reason) {
    heroExpressionError.value = reason instanceof Error ? reason.message : '算式无法渲染。'
  }
}

/** 按容器可用宽度缩放舞台，并同步占位尺寸，确保缩放后没有横向滚动条。 */
const resizeHeroDemo = (): void => {
  const host = stageHost.value
  const frame = host?.querySelector<HTMLElement>('.docs-home-grid-stage-frame')
  const stage = frame?.querySelector<HTMLElement>('.docs-home-grid-stage')
  if (!host || !frame || !stage) return

  const hostStyle = getComputedStyle(host)
  const paddingWidth = Number.parseFloat(hostStyle.paddingLeft) + Number.parseFloat(hostStyle.paddingRight)
  const paddingHeight = Number.parseFloat(hostStyle.paddingTop) + Number.parseFloat(hostStyle.paddingBottom)
  const frameMarginTop = Number.parseFloat(getComputedStyle(frame).marginTop) || 0
  const availableWidth = Math.max(0, host.clientWidth - paddingWidth)
  const availableHeight = Math.max(0, host.clientHeight - paddingHeight - frameMarginTop)
  const naturalWidth = stage.offsetWidth
  const naturalHeight = stage.offsetHeight
  if (!availableWidth || !naturalWidth || !naturalHeight) return

  const widthScale = Math.min(1.3, availableWidth / naturalWidth)
  const widthScaledHeight = naturalHeight * widthScale
  /* 默认竖式只会轻微超高时收进可视区；明显过长的竖式保留纵向滚动查看。 */
  const scale =
    availableHeight > 0 && widthScaledHeight <= availableHeight * 1.25
      ? Math.min(widthScale, availableHeight / naturalHeight)
      : widthScale
  stage.style.transform = `scale(${scale})`
  stage.style.transformOrigin = 'top left'
  frame.style.width = `${naturalWidth * scale}px`
  frame.style.height = `${naturalHeight * scale}px`
}

watch(heroExpression, renderHeroDemo)

onMounted(() => {
  moveDemoToHero()
  renderHeroDemo()
  if (stageHost.value) {
    stageResizeObserver = new ResizeObserver(resizeHeroDemo)
    stageResizeObserver.observe(stageHost.value)
  }
})

onBeforeUnmount(() => {
  stageResizeObserver?.disconnect()
  if (copiedInstallTimer.id) window.clearTimeout(copiedInstallTimer.id)
})
</script>

<template>
  <div class="docs-home-experience">
    <section class="docs-home-install" aria-labelledby="docs-home-install-title">
      <p class="docs-home-eyebrow">QUICK START</p>
      <h2 id="docs-home-install-title">从排版环境开始，跑通第一个竖式</h2>
      <p class="docs-home-lead">
        先按环境选择 KaTeX、LaTeX 或网页与 Node.js API；这里只给安装和最小调用，完整步骤放在教程，参数与命令放在参考。
      </p>
      <div class="docs-home-install-tabs" role="tablist" aria-label="接入方式">
        <button
          v-for="(guide, method) in installGuides"
          :id="`docs-home-install-tab-${method}`"
          :key="method"
          class="docs-home-install-tab"
          :class="{ 'docs-home-install-tab--active': activeInstallMethod === method }"
          type="button"
          role="tab"
          :aria-selected="activeInstallMethod === method"
          aria-controls="docs-home-install-panel"
          @click="activeInstallMethod = method"
        >
          {{ guide.label }}
        </button>
      </div>
      <div
        id="docs-home-install-panel"
        class="docs-home-install-panel"
        role="tabpanel"
        :aria-labelledby="`docs-home-install-tab-${activeInstallMethod}`"
      >
        <div class="docs-home-install-method">
          <div class="docs-home-install-heading">
            <span>安装</span>
            <small>{{ activeInstallGuide.installHint }}</small>
          </div>
          <div class="docs-home-install-command-row">
            <pre class="docs-home-install-command"><code>{{ activeInstallGuide.install }}</code></pre>
            <button
              class="docs-home-copy-button docs-home-icon-button"
              type="button"
              :aria-label="
                copiedInstallSection === 'install'
                  ? '安装内容已复制'
                  : copiedInstallSection === 'failed'
                    ? '复制安装内容失败'
                    : '复制安装内容'
              "
              :title="
                copiedInstallSection === 'install'
                  ? '已复制'
                  : copiedInstallSection === 'failed'
                    ? '复制失败，请重试'
                    : '复制'
              "
              @click="copyInstallGuide('install')"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="8" y="8" width="11" height="11" rx="2" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
        </div>
        <div class="docs-home-install-method docs-home-install-method--usage">
          <div class="docs-home-install-heading">
            <span>最小使用</span>
            <small>{{ activeInstallGuide.usageHint }}</small>
          </div>
          <div class="docs-home-install-command-row">
            <pre class="docs-home-install-command"><code>{{ activeInstallGuide.usage }}</code></pre>
            <button
              class="docs-home-copy-button docs-home-icon-button"
              type="button"
              :aria-label="
                copiedInstallSection === 'usage'
                  ? '使用示例已复制'
                  : copiedInstallSection === 'failed'
                    ? '复制使用示例失败'
                    : '复制使用示例'
              "
              :title="
                copiedInstallSection === 'usage'
                  ? '已复制'
                  : copiedInstallSection === 'failed'
                    ? '复制失败，请重试'
                    : '复制'
              "
              @click="copyInstallGuide('usage')"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="8" y="8" width="11" height="11" rx="2" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            </button>
          </div>
        </div>
        <div class="docs-home-install-links">
          <a
            v-for="link in activeInstallGuide.links"
            :key="link.link"
            :href="toHref(link.link, link.external)"
            :target="link.external ? '_blank' : undefined"
            :rel="link.external ? 'noopener noreferrer' : undefined"
          >
            {{ link.label }} →
          </a>
        </div>
      </div>
    </section>

    <!-- VuePress 默认 hero 由主题渲染；挂载后将 demo 与表达式输入一起移动到主标题右侧。 -->
    <div ref="resultHost" class="docs-home-result-host docs-home-result--hero">
      <div ref="stageHost" class="docs-home-result" aria-label="shushi 表达式的竖式渲染结果"></div>
      <label class="docs-home-expression-input">
        <span class="docs-home-sr-only">shushi 表达式，修改后即时更新竖式</span>
        <input
          v-model="heroExpression"
          type="text"
          spellcheck="false"
          autocomplete="off"
          aria-label="shushi 表达式，修改后即时更新竖式"
        />
        <small v-if="heroExpressionError" role="alert">{{ heroExpressionError }}</small>
      </label>
    </div>

    <section class="docs-home-feature-section" aria-labelledby="docs-home-scenarios-title">
      <div class="docs-home-section-heading">
        <div>
          <p class="docs-home-eyebrow">DOCUMENTATION MAP</p>
          <h2 id="docs-home-scenarios-title">按任务找文档</h2>
          <p class="docs-home-section-lead">
            文档站分为教程、操作指南、参考和解释四类。先选当前任务，需要精确查命令或参数时再进入参考；每个分类都有独立总览页。
          </p>
        </div>
      </div>
      <div class="docs-home-scenario-grid">
        <article v-for="group in docScenarios" :key="group.title" class="docs-home-scenario-card">
          <div class="docs-home-scenario-head">
            <h3>{{ group.title }}</h3>
            <a :href="toHref(group.overview.link)">{{ group.overview.text }} →</a>
          </div>
          <ul class="docs-home-feature-list">
            <li v-for="item in group.items" :key="item.link">
              <a :href="toHref(item.link)">{{ item.label }}</a>
            </li>
          </ul>
        </article>
      </div>
    </section>
  </div>
</template>

<style>
.docs-home-experience {
  display: grid;
  gap: 4rem;
  padding-bottom: 4rem;
}

.docs-home-install,
.docs-home-feature-section {
  scroll-margin-top: calc(var(--navbar-height) + 2rem);
}

.docs-home-install {
  display: grid;
  justify-items: start;
  gap: 0.65rem;
  text-align: left;
}

.docs-home-install-method {
  display: grid;
  gap: 0.45rem;
  width: min(100%, 72rem);
  margin-top: 0.35rem;
}

.docs-home-install-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  width: min(100%, 72rem);
  margin-top: 0.55rem;
  padding: 4px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg-alt);
}

.docs-home-install-tab {
  border: 0;
  border-radius: 9px;
  padding: 0.65rem 0.8rem;
  color: var(--vp-c-text-mute);
  background: transparent;
  cursor: pointer;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  transition:
    background-color 0.2s,
    color 0.2s,
    box-shadow 0.2s;
}

.docs-home-install-tab:hover {
  color: var(--vp-c-accent-hover);
  background: var(--vp-c-accent-soft);
}

.docs-home-install-tab--active,
.docs-home-install-tab--active:hover {
  color: var(--vp-c-bg);
  background: var(--vp-c-accent);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--vp-c-accent) 28%, transparent);
}

.docs-home-install-tab:focus-visible {
  outline: 2px solid var(--vp-c-accent-hover);
  outline-offset: 2px;
}

.docs-home-install-panel {
  display: grid;
  gap: 0.55rem;
  width: min(100%, 72rem);
  padding: 0.85rem 1rem 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-elv);
}

.docs-home-install-method--usage {
  margin-top: 0.6rem;
}

.docs-home-install-heading {
  display: flex;
  align-items: baseline;
  gap: 0.65rem;
  color: var(--vp-c-text);
  font-size: 0.86rem;
  font-weight: 800;
}

.docs-home-install-heading small {
  color: var(--vp-c-text-mute);
  font-size: 0.76rem;
  font-weight: 500;
}

.docs-home-eyebrow {
  margin: 0;
  color: var(--vp-c-accent);
  font-family: ui-monospace, 'Cascadia Code', Consolas, monospace;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.docs-home-install h2,
.docs-home-section-heading h2 {
  margin: 0;
  /* 首页标题不是正文锚点，清除 VuePress 全局标题为 header-offset 预留的顶部空间。 */
  padding-top: 0 !important;
  color: var(--vp-c-text);
  font-size: clamp(1.55rem, 3vw, 2.25rem);
  letter-spacing: -0.04em;
  line-height: 1.2;
}

.docs-home-install-command {
  min-width: 0;
  flex: 1 1 auto;
  margin: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  color: var(--vp-c-text);
  background: var(--vp-c-bg-alt);
  font-family: ui-monospace, 'Cascadia Code', Consolas, monospace;
  font-size: 0.82rem;
  line-height: 1.7;
  overflow-x: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* VuePress 会给正文内所有 code 添加内联背景；安装命令内部只保留外层面板背景。 */
.vp-home [vp-content] .docs-home-install-command code {
  padding: 0;
  border-radius: 0;
  color: inherit;
  background: transparent;
}

.docs-home-install-command-row {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: 0.65rem;
  width: 100%;
  max-width: 100%;
}

.docs-home-install-command-row .docs-home-install-command {
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  padding: 0.7rem 4.25rem 0.7rem 1rem;
}

.docs-home-install-command-row .docs-home-icon-button {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 1;
}

.docs-home-copy-button {
  flex: 0 0 auto;
  align-self: stretch;
  border: 1px solid var(--vp-c-accent);
  border-radius: 10px;
  padding: 0 1rem;
  color: var(--vp-c-bg);
  background: var(--vp-c-accent);
  cursor: pointer;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    transform 0.2s;
}

.docs-home-icon-button {
  display: grid;
  width: 2.35rem;
  min-width: 2.35rem;
  height: 2.35rem;
  align-self: center;
  place-items: center;
  box-sizing: border-box;
  padding: 0;
}

.docs-home-icon-button svg {
  width: 1.1rem;
  height: 1.1rem;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.docs-home-copy-button:hover {
  border-color: var(--vp-c-accent-hover);
  background: var(--vp-c-accent-hover);
}

.docs-home-copy-button:active {
  transform: translateY(1px);
}

.docs-home-copy-button:focus-visible {
  outline: 2px solid var(--vp-c-accent-hover);
  outline-offset: 3px;
}

.docs-home-install-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 1.25rem;
  margin-top: 0.15rem;
  font-size: 0.8rem;
}

.docs-home-install-links a {
  color: var(--vp-c-accent);
  font-weight: 600;
  text-decoration: none;
}

.docs-home-install-links a:hover {
  color: var(--vp-c-accent-hover);
  text-decoration: underline;
}

.docs-home-section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 1.25rem;
}

.docs-home-result-host {
  --docs-home-demo-height: 228px;
  --docs-home-expression-input-height: 42px;
  display: grid;
  min-width: 0;
  gap: 0.55rem;
  align-content: start;
}

.docs-home-result {
  display: grid;
  height: var(--docs-home-demo-height);
  min-height: 0;
  align-content: start;
  justify-content: center;
  overflow: auto;
  overscroll-behavior: contain;
  /* 滚动条只在需要时出现，避免默认竖式被预留槽位挤窄。 */
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--vp-c-text-mute) 48%, transparent) transparent;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-sizing: border-box;
  /* 采用顶部起始对齐，避免长竖式在缩放后因居中定位贴顶或被裁切。 */
  padding: 1rem;
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--vp-c-accent) 8%, transparent) 1px, transparent 1px),
    linear-gradient(color-mix(in srgb, var(--vp-c-accent) 8%, transparent) 1px, transparent 1px), var(--vp-c-bg-elv);
  background-size: 28px 28px;
}

.docs-home-result::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.docs-home-result::-webkit-scrollbar-track,
.docs-home-result::-webkit-scrollbar-corner {
  background: transparent;
}

.docs-home-result::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}

.docs-home-result::-webkit-scrollbar-thumb {
  border: 1px solid transparent;
  border-radius: 999px;
  background: color-mix(in srgb, var(--vp-c-text-mute) 48%, transparent);
  background-clip: padding-box;
}

.docs-home-result::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--vp-c-text-mute) 70%, transparent);
  background-clip: padding-box;
}

.docs-home-result .docs-home-grid-stage {
  flex: 0 0 auto;
  transform-origin: top left;
}

.docs-home-grid-stage-frame {
  flex: 0 0 auto;
  margin-inline: auto;
  margin-top: 0.45rem;
}

.docs-home-expression-input {
  position: relative;
  display: grid;
  min-width: 0;
}

.docs-home-expression-input input {
  width: 100%;
  height: var(--docs-home-expression-input-height);
  min-width: 0;
  box-sizing: border-box;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 0.55rem 0.75rem;
  color: var(--vp-c-text);
  background: var(--vp-c-bg-alt);
  font:
    700 0.76rem/1.2 ui-monospace,
    'Cascadia Code',
    Consolas,
    monospace;
}

.docs-home-expression-input input:focus {
  border-color: var(--vp-c-accent);
  outline: 2px solid var(--vp-c-accent-soft);
  outline-offset: 1px;
}

.docs-home-expression-input small {
  position: absolute;
  top: calc(100% + 0.3rem);
  left: 0;
  width: 100%;
  box-sizing: border-box;
  color: #d13c4b;
  font-size: 0.7rem;
  line-height: 1.35;
}

.docs-home-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* 首页 demo 在挂载后进入默认主题 hero 的第二列；正文中的源码说明仍保持完整宽度。 */
.vp-home .vp-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 320px);
  grid-template-rows: auto auto auto;
  align-items: center;
  column-gap: 3rem;
  width: min(100%, var(--homepage-content-width));
  max-width: var(--homepage-content-width);
  margin-inline: auto;
  text-align: left;
}

.vp-home .vp-hero #main-title {
  margin-left: 0;
  margin-right: 0;
  text-align: left;
}

.vp-home .vp-hero #main-title,
.vp-home .vp-hero .vp-hero-description,
.vp-home .vp-hero .vp-hero-actions {
  grid-column: 1;
}

.vp-home .vp-hero .vp-hero-actions {
  gap: 0.55rem;
  justify-content: flex-start;
  margin-left: 0;
  margin-right: 0;
  margin-top: 0.85rem;
  margin-bottom: 1rem;
}

.vp-home .vp-hero .vp-hero-action-button {
  border-radius: 10px;
  padding: 0.55rem 0.9rem;
  font-size: 0.84rem;
}

.vp-home .vp-hero .docs-home-result--hero {
  grid-column: 2;
  grid-row: 1 / span 3;
  width: 100%;
  min-height: 0;
  /* Hero 左列按钮组保留了 1rem 的下方节奏，这里用同样的外边距对齐输入框底边。 */
  margin: 0 0 1rem;
  /* 让最简宏输入框的底边与左侧 Hero 按钮组的底边落在同一条线上。 */
  align-self: end;
}

.docs-home-result .grid-text {
  position: absolute;
  display: block;
  width: max-content;
  color: var(--vp-c-text);
  font-family: var(--site-font-family);
  font-size: var(--grid-font-size, 27px);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.docs-home-result .grid-edge,
.docs-home-result .grid-corner,
.docs-home-result .grid-guide-line {
  position: absolute;
}

.docs-home-result .grid-edge {
  background: var(--vp-c-text);
}

.docs-home-result .grid-corner {
  border-right: 3px solid var(--vp-c-text);
  border-bottom: 3px solid var(--vp-c-text);
  border-bottom-right-radius: var(--grid-corner-radius);
}

.docs-home-result .grid-text[data-style-token='addition.addend'] {
  color: #c43e49;
}

.docs-home-result .grid-text[data-style-token='addition.operator'] {
  color: #7b3fa0;
}

.docs-home-result .grid-text[data-style-token='addition.carry'] {
  color: #00a079;
}

.docs-home-result .grid-text[data-style-token='addition.sum'] {
  color: #be4c00;
}

.docs-home-result .grid-edge[data-style-token='addition.sum-bar'] {
  background: #4a5f78;
}

.docs-home-lead {
  max-width: 55rem;
  margin: 1rem 0 0;
  color: var(--vp-c-text-mute);
  font-size: 1rem;
  line-height: 1.85;
}

.docs-home-feature-section {
  scroll-margin-top: calc(var(--navbar-height) + 2rem);
  display: grid;
  gap: 0.75rem;
  padding-top: 1.7rem;
}

.docs-home-feature-section .docs-home-section-heading {
  width: 100%;
  margin-bottom: 0;
}

.docs-home-feature-section .docs-home-section-heading > div {
  width: 100%;
}

.docs-home-feature-section .docs-home-section-heading h2 {
  width: 100%;
  border-bottom: 1px solid var(--vp-c-divider);
  padding-bottom: 0.85rem !important;
}

.vp-home [vp-content] .docs-home-section-lead {
  max-width: 58rem;
  margin: 0.65rem 0 0 !important;
  color: var(--vp-c-text-mute);
  font-size: 0.94rem;
  line-height: 1.7;
}

.docs-home-scenario-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.docs-home-scenario-card {
  display: grid;
  gap: 0.55rem;
  align-content: start;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 1rem 1.15rem;
  background: var(--vp-c-bg-elv);
}

.docs-home-scenario-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.vp-home [vp-content] .docs-home-scenario-head h3 {
  margin: 0 !important;
  padding-top: 0 !important;
  color: var(--vp-c-text);
  font-size: 1rem;
  line-height: 1.35;
}

.docs-home-scenario-head a {
  color: var(--vp-c-accent);
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.docs-home-scenario-head a:hover {
  color: var(--vp-c-accent-hover);
  text-decoration: underline;
}

.docs-home-feature-list {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding-left: 1.15rem;
  color: var(--vp-c-text-mute);
  font-size: 0.84rem;
  line-height: 1.75;
}

.docs-home-feature-list a {
  color: var(--vp-c-text);
  text-decoration: none;
}

.docs-home-feature-list a:hover {
  color: var(--vp-c-accent);
  text-decoration: underline;
}

@media (max-width: 800px) {
  .docs-home-section-heading {
    align-items: start;
    flex-direction: column;
    gap: 0.75rem;
  }
}

@media (max-width: 640px) {
  .docs-home-scenario-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .docs-home-experience {
    gap: 3.5rem;
  }
  .docs-home-install-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .docs-home-install-command-row {
    align-items: stretch;
  }
  .docs-home-install-heading {
    align-items: start;
    flex-direction: column;
    gap: 0.2rem;
  }
  .docs-home-copy-button {
    padding: 0;
  }
}

@media (max-width: 720px) {
  .vp-home .vp-hero {
    display: block;
  }

  .vp-home .vp-hero .docs-home-result--hero {
    width: min(100%, 320px);
    min-height: 0;
    margin: 2rem auto 0;
  }
}
</style>
