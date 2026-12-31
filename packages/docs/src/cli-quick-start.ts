export const cliQuickStart = {
  label: 'CLI',
  install: 'npm install -g @u1in/shushi-image',
  installHint: '也可下载独立程序。',
  usage: `shushi-image "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.svg
shushi-image --format png "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png`,
  usageHint: '把宏源码放在引号里，用 > 保存图片。',
  links: [
    { label: 'CLI 教程', link: '/tutorials/cli' },
    { label: 'GitHub Releases', link: 'https://github.com/u1in/shushi/releases', external: true },
  ],
}
