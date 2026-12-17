---
title: 教程：在 MathJax 网页中使用竖式
---

# 教程：在 MathJax 网页中使用竖式

Shushi MathJax 插件为 MathJax 4 的 TeX 输入增加 `\shushi{算式}` 和 `\shushiMacro{网格宏}`。它复用 `@u1in/shushi-core` 的计算与网格布局，既能写在行内公式，也能放在公式块中。插件支持 MathJax 的 SVG 和 CHTML 输出；MathJax 3 及更早版本不在支持范围内。

## 下载并加载

从 [GitHub Releases](https://github.com/u1in/shushi/releases) 下载单独的 `shushi-mathjax.js` 附件，放在网页旁。以下页面示例通过 CDN 加载 MathJax 4，插件自身从当前目录加载；实际部署时可改为自己的静态资源地址。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <script>
      // 在加载 MathJax 前注册扩展路径和 TeX 包。
      window.MathJax = {
        loader: { paths: { shushi: '.' }, load: ['[shushi]/shushi-mathjax.js'] },
        tex: { packages: { '[+]': ['shushi'] }, inlineMath: [['$', '$']] },
      }
    </script>
    <script defer src="https://cdn.jsdelivr.net/npm/mathjax@4/tex-svg.js"></script>
  </head>
  <body>
    <p>加法：$\shushi{356+278}$</p>
    <p>长除法：$\shushi{17/5}$</p>
    <p>手写宏：$\shushiMacro{3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;}$</p>
  </body>
</html>
```

通过本地 HTTP 服务打开页面，预期看到加法进位、长除法过程以及手写竖式。需要离线使用时，MathJax 及其字体资源也要部署到本地；上例的 CDN 地址本身需要网络。

升级时，请将旧文档中首字母大写的两个命令分别改为 `\shushi` 和 `\shushiMacro`；旧名称不再提供。

## 输入与限制

- `\shushi{...}` 接受 [`shushi`](../technical/api/shushi.md) 支持的表达式，例如 `1234*56`、`17/5`、`|48`、`|12 18` 和 `(13)2`。计算选项使用门户默认值；插件当前不提供 `\shushi[选项]`。
- `\shushiMacro{...}` 使用项目的[网格宏语法](../macro/快速开始.md)，并由 `compileMacro` 编译；它不同于原生 LaTeX 宏包支持的最简宏子集。
- 插件限制每段输入最多 10000 个字符，每个场景最多 150 行、150 列和 2000 个图元。无效算式或超出限制时，MathJax 在公式位置显示错误信息。
- 线条与文字以 MathJax 节点绘制，弯角和斜线采用小矩形近似。不同输出模式、字体或缩放下，字形和基线可能与项目 SVG 有细微差异；插件不提供 DOM 交互与步骤播放；网格辅助线、自定义字体和仅通过样式 token 指定的颜色目前不在插件输出范围内。
- MathJax 插件与完整 LaTeX 编译器中的 `shushi.sty` 是两个独立出口。本文的 JS 文件不能通过 `\usepackage` 加载，`shushi.sty` 也不能直接被 MathJax 加载。

插件文件需要网站主动配置加载；只把含 `\shushi` 的 Markdown 发到其他网站，不会让对方自动获得这个命令。
