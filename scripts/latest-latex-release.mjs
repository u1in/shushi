import { readFileSync } from 'node:fs'

// gh api --paginate --jq '.[]' 每行输出一个发布记录。
const releases = readFileSync(0, 'utf8').split('\n').filter(Boolean).map(JSON.parse)

const versions = releases.flatMap((release) => {
  const version = release.tag_name?.match(/^latex-v(\d+\.\d+\.\d+)$/)?.[1]
  if (!version || release.draft) return []

  const assetUrl = (name) =>
    release.assets.find((asset) => asset.state === 'uploaded' && asset.name === name)?.browser_download_url
  const zip = assetUrl('shushi-latex-' + version + '.zip')
  const pdf = assetUrl('shushi-latex-' + version + '.pdf')
  if (!zip || !pdf) return []
  const sty = assetUrl('shushi.sty')
  const tex = assetUrl('example.tex')
  const mathjax = assetUrl('shushi-mathjax.js')
  // 单文件附件可独立下载；旧版本发布记录没有它们时仍保留 ZIP 与 PDF 入口。
  return [
    {
      version,
      zip,
      pdf,
      ...(sty ? { sty } : {}),
      ...(tex ? { tex } : {}),
      ...(mathjax ? { mathjax } : {}),
      release: release.html_url,
    },
  ]
})

versions.sort((left, right) => {
  const leftParts = left.version.split('.').map(Number)
  const rightParts = right.version.split('.').map(Number)
  return rightParts[0] - leftParts[0] || rightParts[1] - leftParts[1] || rightParts[2] - leftParts[2]
})

console.log(JSON.stringify(versions[0] ?? null))
