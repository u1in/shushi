---
title: 操作指南：获取过程数据并播放运算步骤
---

# 操作指南：获取过程数据并播放运算步骤

本页说明如何读取计算器产出的步骤快照，并只显示从开头到当前步骤的竖式内容。适合制作“下一步 / 上一步 / 自动播放”的教学控件。

## 步骤数据从哪里来

每个门户结果都带有 `computation`。其中的 `calculationSteps` 是计算器按执行顺序写入的前缀快照数组：补零、等值移动、小数点、进位、借位、部分积和试商都在其中；每一项只包含当下可以验证的数据。

```ts
import { shushi } from '@u1in/shushi-core'

const { computation } = shushi('356 + 278')
const totalSteps = computation.calculationSteps.length

console.log(totalSteps) // 步骤总数
console.log(computation.calculationSteps[0]) // 第一步的前缀快照
```

需要步骤总数时，优先读取 `computation.calculationSteps.length`；部分运算还提供专用辅助函数：

- 减法：`getSubtractionStepCount(computation)`
- 乘法：`getMultiplicationStepCount(computation)`
- 长除法：`getDivisionPlaybackStepCount(computation)`
- 组合运算：`getCompositeArithmeticStepCount(computation)`

不要用 `computation.steps.length` 代替播放步数：`steps` 是逐列或逐轮试商的算法摘要，`calculationSteps` 才是完整的可播放序列。

## 用 `visibleStepCount` 显示前 N 步

把目标步数放进 `settings.visibleStepCount`，再调用门户重新生成宏源码和场景。布局器只截取 `calculationSteps` 的前缀，不会另外生成计算事件。

```ts
import { shushi } from '@u1in/shushi-core'
import '@u1in/shushi-core/renderer.css'

const host = document.querySelector('#result')

function showStep(visibleStepCount?: number) {
  host?.replaceChildren()
  const result = shushi('356 + 278', {
    renderMode: 'div',
    el: host ?? undefined,
    settings: visibleStepCount === undefined ? undefined : { visibleStepCount },
  })
  return result
}

showStep(1) // 只显示第 1 步
showStep(2) // 显示前 2 步
showStep() // 未设置 visibleStepCount：显示完整结果
```

每次调用 `el` 都会向容器追加渲染节点；制作播放控件时，先清空或替换容器内容，或者每次创建新的容器。也可以不传 `el`，直接消费返回的 `scene`，再用 `renderDomGrid(scene)` 或 `renderSvgString(scene)` 输出。

## 用结构化请求播放

`shushiCore()` 同样接受 `settings.visibleStepCount`，适合页面已经持有结构化运算参数的情况：

```ts
import { shushiCore } from '@u1in/shushi-core'

const step = (visibleStepCount: number) =>
  shushiCore({
    operation: 'division',
    divisor: '25',
    dividend: '10230',
    renderMode: 'svg-string',
    settings: { visibleStepCount },
  })

const firstFrame = step(1)
const secondFrame = step(2)
```

## 两个常见注意点

- 乘法默认隐藏乘数为零的部分积行；开启 `settings.showZeroMultiplicationSteps: true` 只改变显示，不改变计算结果或播放步数。
- 加、减、乘的 `settings.useMinimalDecimalResult` 默认关闭；开启后只在完整结果帧用 `STRIKE` 标记末尾可省略的 `0`，不会增加播放步数。
- 组合加减乘的 `calculationSteps` 是按书写顺序扁平展开的全部步骤，`visibleStepCount` 直接作用于这组扁平序列，不需要也不应该依次拼接多个单项宏。

## 相关参考

- [`shushi`](../technical/api/shushi.md) · [`shushiCore`](../technical/api/shushiCore.md)
- [`getSubtractionStepCount`](../technical/api/getSubtractionStepCount.md)
- [`getMultiplicationStepCount`](../technical/api/getMultiplicationStepCount.md)
- [`getDivisionPlaybackStepCount`](../technical/api/getDivisionPlaybackStepCount.md)
- [`getCompositeArithmeticStepCount`](../technical/api/getCompositeArithmeticStepCount.md)
- 理解过程数据与场景的关系：[解释：一条竖式怎样生成](../explain/architecture.md)
