/** 文档站首页的 MathJax 安装和最小接入内容；完整规则见 MathJax 教程。 */
export const mathjaxQuickStart = {
  label: 'MathJax',
  install: '从 GitHub Releases 下载 shushi-mathjax.js，并放到网页旁',
  usage: String.raw`<script>
  window.MathJax = {
    loader: { paths: { shushi: '.' }, load: ['[shushi]/shushi-mathjax.js'] },
    tex: { packages: { '[+]': ['shushi'] }, inlineMath: [['$', '$']] },
  }
</script>
<script defer src="https://cdn.jsdelivr.net/npm/mathjax@4/tex-svg.js"></script>

<p>$\shushi{356+278}$</p>`,
  installHint: '下载独立插件文件；MathJax 4 需另行加载。',
  usageHint: '先配置插件，再加载 MathJax；在公式中输入算式。',
  links: [
    { label: '下载插件', link: 'https://github.com/u1in/shushi/releases', external: true },
    { label: 'MathJax 教程', link: '/tutorials/mathjax' },
  ],
}
