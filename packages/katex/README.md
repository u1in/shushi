# Shushi KaTeX 宏

在 KaTeX 公式里输入算式或手写网格宏，让竖式和普通数学公式一起排版。KaTeX 宏由 `@u1in/shushi-core` 5.3.0 起提供，KaTeX 运行时由宿主应用提供。

## 获取与使用

```sh
npm install katex @u1in/shushi-core
```

将 `createKatexMacros()` 的返回值传给 KaTeX 的 `macros` 选项即可使用 `\Shushi` 和 `\ShushiMacro`。

- 接入步骤与最小示例：[KaTeX 教程](https://u1in.github.io/shushi/doc/katex.html)
- 命令、选项、输入范围与兼容性：[KaTeX 宏命令参考](https://u1in.github.io/shushi/doc/reference/katex-commands.html)
- 函数签名：[`createKatexMacros` API](https://u1in.github.io/shushi/doc/technical/api/createKatexMacros.html)

## 版本与发布

KaTeX 宏随 `@u1in/shushi-core` 一起通过 npm 发布，版本由 Changesets 管理；升级 KaTeX 后应复验宏，因为函数宏的取参接口由 KaTeX 提供。
