# Shushi MathJax 4 插件

此目录构建供 MathJax 4 网页加载的独立组件。`\shushi{算式}` 生成计算竖式，`\shushiMacro{网格宏}` 编译手写网格宏；详细输入范围和限制见 [MathJax 教程](../docs/tutorials/mathjax.md)。

## 构建与查看示例

在仓库根目录执行：

```bash
npm install
npm run build:mathjax
python3 -m http.server 8000 --directory dist/mathjax
```

打开 `http://localhost:8000/example.html`。构建会把本目录的 `example.html` 与 `shushi-mathjax.js` 一起放到 `dist/mathjax/`。示例通过 CDN 加载 MathJax 4，因此需要网络；如需离线使用，请自行部署 MathJax 和字体资源。`example.html` 是本地使用示例，GitHub Release 单独发布插件 JavaScript。

运行 `npm run test:mathjax` 可验证组件的 SVG、CHTML、错误处理与发布清单。
