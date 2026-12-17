<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { withBase } from 'vuepress/client'

interface LatexRelease {
  version: string
  zip: string
  pdf: string
  sty?: string
  tex?: string
  mathjax?: string
  release: string
}

const latest = ref<LatexRelease | null>(null)
const releasesUrl = 'https://github.com/u1in/shushi/releases'

onMounted(async () => {
  // 发布链接由 Pages 构建写入。开发环境和首发前使用发布列表作为入口。
  try {
    const response = await fetch(withBase('/latex-release.json'))
    if (response.ok) latest.value = await response.json()
  } catch {
    // 下载清单暂不可用时，仍可从 GitHub 查看发布记录。
  }
})
</script>

<template>
  <p v-if="latest">
    <a :href="latest.zip">下载 LaTeX 宏包 ZIP（v{{ latest.version }}）</a>
    · <a :href="latest.pdf">示例 PDF</a>
    <template v-if="latest.sty"> · <a :href="latest.sty">shushi.sty</a></template>
    <template v-if="latest.tex"> · <a :href="latest.tex">example.tex</a></template>
    <template v-if="latest.mathjax"> · <a :href="latest.mathjax">MathJax 插件</a></template>
    · <a :href="latest.release">发布说明</a>
  </p>
  <p v-else><a :href="releasesUrl">查看 GitHub 发布记录</a></p>
</template>
