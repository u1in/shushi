---
title: 教程：5 分钟在网页或 Node.js 中生成竖式
---

# 教程：5 分钟在网页或 Node.js 中生成竖式

本教程用 `@u1in/shushi-core` 完成两种最小调用：在 Node.js 中输出 SVG 字符串，在浏览器中挂载可交互的 DOM 竖式。完成后你会拿到过程数据、可编辑宏源码和场景，而不只是一张图片。

## 准备环境

需要 Node.js `16.6` 或更新版本，以及能运行 `npm` 的项目目录。

```bash
npm install @u1in/shushi-core
```

## 第一步：在 Node.js 或 SSR 中生成 SVG 字符串

`shushi()` 的默认渲染模式是 `svg-string`，不需要浏览器 DOM：

```ts
import { shushi } from '@u1in/shushi-core'

const result = shushi('356 + 278')

console.log(result.computation.sumDigits) // '634'
console.log(result.source) // 可复制、编辑的宏源码
console.log(result.rendered.startsWith('<svg')) // true
```

返回结果包含：

- `computation`：运算过程数据，包括按执行顺序排列的 `calculationSteps`；
- `source`：计算器生成的宏源码，与人工手写的宏源码使用同一个解析器和编译器；
- `scene`：统一的 `GridScene`，渲染前的完整场景契约；
- `rendered`：当前渲染模式的输出，此处为 SVG 字符串；
- `inspection`：把场景图元回溯到宏源码 AST 的检查器。

## 第二步：在浏览器中挂载 DOM 竖式

浏览器中先引入核心包样式，再传入 `renderMode: 'div'` 和挂载点 `el`：

```ts
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const host = document.querySelector('#result')
if (host) {
  const { rendered } = shushi('356 + 278', {
    renderMode: 'div',
    el: host,
  })
  console.log(rendered instanceof HTMLElement) // true
}
```

渲染结果会自动挂载到 `host` 下。改用 `renderMode: 'svg'` 会得到可插入页面的 SVG DOM；`renderMode` 省略时使用 `svg-string`，适合 Node.js、SSR、导出与截图。

## 第三步：试试其他运算

`shushi()` 会自动识别表达式类型：

```ts
shushi('1.2 + 3.04') // 小数加法
shushi('10230 ÷ 25') // 长除法，除号也可写作 /
shushi('|48') // 质因数分解
shushi('|12 24') // 求公因数
shushi('(13)2') // 十进制 13 转为二进制
shushi('125 + 75 - 20 × 3') // 按书写顺序从左到右计算
```

长除法必须单独书写，不能与加减乘混在同一条表达式里。需要精确指定运算类型、短除法模式或计算选项时，使用结构化入口：

```ts
import { shushiCore } from '@u1in/shushi-core'

const result = shushiCore({
  operation: 'division',
  divisor: '25',
  dividend: '10230',
})
```

注意结构化长除法使用 `divisor`（除数）在前、`dividend`（被除数）在后的字段顺序。

## 下一步

- 按任务控制可见步骤：[操作指南：获取过程数据并播放运算步骤](../guides/step-playback.md)
- 查完整参数与返回结构：[参考总览](../reference/index.md) · [`shushi`](../technical/api/shushi.md) · [`shushiCore`](../technical/api/shushiCore.md)
- 想手写宏控制行列与线条：[宏语言参考](../macro/快速开始.md)
- 理解计算、布局和渲染为什么分层：[解释：一条竖式怎样从输入到画面](../explain/architecture.md)
- 比较三个接入方式：[LaTeX、KaTeX 与 API 为什么并存](../explain/outlets.md)
- 遇到报错：[操作指南：常见问题与排查](../guides/troubleshooting.md)
