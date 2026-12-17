<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId } from 'vue'
import { AUTO_COLOR_THEME_FALLBACK } from '@u1in/shushi-core'
import { formatAutoColorThemeObject, type AutoColorThemeColorValues } from './autoColorTheme'

const props = defineProps<{
  modelValue?: AutoColorThemeColorValues
}>()

const emit = defineEmits<{
  'update:modelValue': [value: AutoColorThemeColorValues | undefined]
}>()

type ThemeColorKey = keyof AutoColorThemeColorValues
type ThemeColorEntry = {
  key: ThemeColorKey
  label: string
  description: string
}

const entries: ThemeColorEntry[] = [
  { key: 'text', label: '普通数字', description: '普通数字与未分类文字' },
  { key: 'carry', label: '进位', description: 'RB 进位提示' },
  { key: 'borrow', label: '借位', description: 'MT / MTD 借位提示' },
  { key: 'operator', label: '运算符', description: '加减乘除运算符' },
  { key: 'decimal', label: '小数点', description: 'DOT 与小数点' },
  { key: 'strike', label: '删除线', description: 'STRIKE 等值变换标记' },
  { key: 'rule', label: '普通线条', description: '横线、边框与短除法分割线' },
  { key: 'bracketRule', label: '厂字线条', description: '除法厂字弯与厂字横' },
]

const isOpen = ref(false)
const defaultColors: AutoColorThemeColorValues = {
  ...AUTO_COLOR_THEME_FALLBACK,
  rule: AUTO_COLOR_THEME_FALLBACK.rule.color!,
  bracketRule: AUTO_COLOR_THEME_FALLBACK.bracketRule.color!,
}
const draft = ref<AutoColorThemeColorValues>({ ...defaultColors })
const copyState = ref<'idle' | 'copied' | 'error'>('idle')
const dialog = ref<HTMLElement>()
const dialogTitleId = useId()
let copyTimer: ReturnType<typeof setTimeout> | undefined

const openDialog = async (): Promise<void> => {
  draft.value = { ...(props.modelValue ?? defaultColors) }
  isOpen.value = true
  await nextTick()
  dialog.value?.focus()
}

const closeDialog = (): void => {
  isOpen.value = false
}

/** 优先使用 Clipboard API，非安全上下文再回退到浏览器原生复制命令。 */
const writeClipboard = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('浏览器拒绝了复制操作。')
}

const copyTheme = async (): Promise<void> => {
  try {
    await writeClipboard(formatAutoColorThemeObject(draft.value, { prefix: 'const colorTheme = ' }))
    copyState.value = 'copied'
  } catch {
    copyState.value = 'error'
  }
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copyState.value = 'idle'
  }, 1600)
}

const applyTheme = (): void => {
  emit('update:modelValue', { ...draft.value })
  closeDialog()
}

const clearTheme = (): void => {
  emit('update:modelValue', undefined)
  closeDialog()
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <span class="auto-color-theme-editor">
    <button
      class="outline-button auto-color-theme-editor__trigger"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="openDialog"
    >
      自动配色
    </button>
    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="dialog"
        class="ocr-modal auto-color-theme-modal"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="dialogTitleId"
        tabindex="-1"
        @click.self="closeDialog"
        @keydown.esc.prevent="closeDialog"
      >
        <section class="ocr-modal__content auto-color-theme-modal__content">
          <div class="ocr-modal__header">
            <div>
              <p :id="dialogTitleId" class="panel-kicker">自动配色</p>
              <p class="auto-color-theme-modal__hint">
                应用主题可为当前预览着色。宏中显式关闭自动配色时，预览仍按宏的样式显示。
              </p>
            </div>
            <button class="ocr-modal__close" type="button" aria-label="关闭颜色编辑" @click="closeDialog">×</button>
          </div>
          <div class="auto-color-theme-editor__fields">
            <label v-for="entry in entries" :key="entry.key" class="auto-color-theme-editor__field">
              <span class="auto-color-theme-editor__label">
                <strong>{{ entry.label }}</strong>
                <small>{{ entry.description }}</small>
              </span>
              <input v-model="draft[entry.key]" type="color" :aria-label="`修改${entry.label}颜色`" />
              <code>{{ draft[entry.key] }}</code>
            </label>
          </div>
          <div class="ocr-modal__actions">
            <button v-if="modelValue" class="outline-button" type="button" @click="clearTheme">移除主题</button>
            <button class="outline-button" type="button" @click="copyTheme">
              {{
                copyState === 'copied' ? '已复制 JS 对象' : copyState === 'error' ? '复制失败，请重试' : '复制 JS 对象'
              }}
            </button>
            <button class="outline-button" type="button" @click="closeDialog">取消</button>
            <button class="primary-button" type="button" @click="applyTheme">应用主题</button>
          </div>
        </section>
      </div>
    </Teleport>
  </span>
</template>
