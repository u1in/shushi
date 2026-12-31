# @u1in/shushi-image

## 0.2.0

### Minor Changes

- a010534: 新增独立的宏图片导出工具，支持 Node.js、Linux 和 Windows 命令行生成 SVG 与 PNG。CLI 与 npm 接口共用默认选项，支持通过 `--config` 读取 JSON 配置。图片使用黑色基线，保留宏中指定的主题或颜色。PNG 后端直接绘制网格，并提供单独的 Linux 和 Windows PNG-only 可执行文件。独立程序内置 txiki.js，并内嵌压缩的位图引擎和字体资源。

  CLI 支持直接传入宏源码字符串，省略宏参数时从标准输入读取。文档站首页和独立教程以直接传参演示导出 SVG 和 PNG。

### Patch Changes

- Updated dependencies [a010534]
  - @u1in/shushi-core@5.7.0
