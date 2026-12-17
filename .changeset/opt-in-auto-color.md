---
'@u1in/shushi-core': minor
---

默认关闭自动配色，普通竖式使用渲染器基础样式。原来依赖默认配色的调用方可传入 `colorTheme: AUTO_COLOR_THEME`，或在宏中写 `KV(autoColor, true)` 恢复内置主题。显式关闭优先于传入的主题，宏压缩和复制时也会保留显式开关。
