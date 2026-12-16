import { readFileSync } from 'node:fs'

// gh api --paginate --jq '.[]' 每行输出一个发布记录。
const releases = readFileSync(0, 'utf8').split('\n').filter(Boolean).map(JSON.parse)

const versions = releases.flatMap((release) => {
  const version = release.tag_name?.match(/^latex-v(\d+\.\d+\.\d+)$/)?.[1]
  if (!version || release.draft) return []

  const assetUrl = (extension) =>
    release.assets.find((asset) => asset.state === 'uploaded' && asset.name === 'shushi-latex-' + version + extension)
      ?.browser_download_url
  const zip = assetUrl('.zip')
  const pdf = assetUrl('.pdf')
  return zip && pdf ? [{ version, zip, pdf, release: release.html_url }] : []
})

versions.sort((left, right) => {
  const leftParts = left.version.split('.').map(Number)
  const rightParts = right.version.split('.').map(Number)
  return rightParts[0] - leftParts[0] || rightParts[1] - leftParts[1] || rightParts[2] - leftParts[2]
})

console.log(JSON.stringify(versions[0] ?? null))
