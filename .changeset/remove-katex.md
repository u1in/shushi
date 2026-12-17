---
'@u1in/shushi-core': minor
---

移除 KaTeX 出口：删除 `createKatexMacros` 与 `renderKatexGrid` 导出，并清理 KaTeX 相关源码、文档、文档站页面、Skill 指引和测试。迁移说明：已有 KaTeX 公式宿主请改用 `shushi()` 或 `shushiCore()` 的 DOM/SVG 输出（`renderDomGrid`、`renderSvgGrid`、`renderSvgString`）；`.tex` 文档继续使用独立的原生宏包 `shushi.sty`。
