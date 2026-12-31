# @u1in/shushi-image

把一段 Shushi 宏源码导出为 SVG 或 PNG。提供 Node.js 接口和内置 txiki.js 的 Linux、Windows x64 单文件程序。PNG 直接绘制网格场景，两个格式共享图元坐标、线条样式和文字锚点。

获取命令和首次导出见[CLI 图片导出教程](https://u1in.github.io/shushi/doc/tutorials/cli.html)。

## Node.js 接口

在 Node.js 16.6 或更新版本中运行 `npm install @u1in/shushi-image`，然后调用：

```js
import { writeFile } from 'node:fs/promises'
import { renderMacroImage } from '@u1in/shushi-image'

const source = '3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;'
await writeFile('result.png', await renderMacroImage(source, { format: 'png' }))
```

`renderMacroImage(source, options?)` 返回 `Promise<Buffer>`；`format` 为 `svg`（默认）或 `png`，`fontFiles` 为 PNG 使用的附加 TTF/OTF/TTC 字体路径数组。SVG 内嵌核心库的内置数学字体；PNG 默认透明背景和原始场景尺寸。

PNG 不自动读取系统字体。随包数学字体不包含中文，使用中文等文字时，通过 `fontFiles` 或 CLI 的 `--font` 指定覆盖对应文字的 TTF/OTF/TTC 字体。字体文件需自行取得并遵守其许可。

SVG 和 PNG 图片中的文字、线条和厂字弯默认绘制为黑色。宏可使用 `KV(autoColor, true)` 启用内置配色，也可显式指定颜色或样式。辅助网格开启时使用辅助线样式。

## 命令行

通过 npm 全局安装时，运行 `npm install -g @u1in/shushi-image` 获取 `shushi-image` 命令。独立程序使用下文对应平台的文件名。

```bash
shushi-image "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.svg
shushi-image --format png "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

宏源码放在引号里，作为一个参数传入。若宏以 `--` 开头，可在宏参数前加上单独的 `--`，并把选项放在分隔符前。省略宏源码时，CLI 从标准输入读取 UTF-8 内容，例如 `shushi-image < macro.txt > result.svg`。图片写到标准输出，错误写到标准错误并返回非零退出码。可用 `--help` 查看帮助。重定向输出时须保留原始图片字节。

### 配置文件

双格式 CLI 与 `renderMacroImage()` 使用相同的默认选项，输出 SVG，附加字体列表为空。用 `--config` 指定 UTF-8 JSON 文件，例如将以下选项保存为 `image.json`。

```json
{
  "format": "png",
  "fontFiles": ["./fonts/chinese.ttf"]
}
```

```bash
shushi-image --config image.json "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

两个字段均可省略。`format` 支持 `svg` 或 `png`，`fontFiles` 为 PNG 增加字体。配置里的相对字体路径从配置文件所在目录解析，`--font` 的相对路径从当前工作目录解析。显式的 `--format` 覆盖配置中的格式，显式的一个或多个 `--font` 覆盖整组 `fontFiles`。PNG-only 入口省略格式时默认输出 PNG。

## 下载可执行文件

打开对应版本的 GitHub Release，在 Assets 中下载 `shushi-image-linux-x64` 或 `shushi-image-windows-x64.exe`。这两个文件均支持 SVG 和 PNG。Linux 下载后执行 `chmod +x shushi-image-linux-x64`。[GitHub Releases](https://github.com/u1in/shushi/releases)

`Build image CLI` 工作流也会在推送 `main`、提交 PR 或手动触发后生成同名的 Actions Artifacts。Release 附件由相应版本标签的源码构建。[GitHub Actions](https://github.com/u1in/shushi/actions/workflows/image.yml)

## 构建独立程序

在构建机器上准备启用了 WebAssembly 的 txiki.js。本项目验证了 **26.11.0**。Windows x64 可从 [txiki.js Releases](https://github.com/saghul/txiki.js/releases/tag/v26.11.0) 下载 `txiki-windows-x86_64.zip` 并把 `tjs.exe` 加入 `PATH`。Linux x64 可按 [txiki.js 构建文档](https://txikijs.org/docs/building/)编译同一版本，将 `tjs` 加入 `PATH`。在 Shushi 仓库根目录运行以下命令。

```bash
npm install
npm run build:image
```

脚本默认构建当前平台。可以用 `SHUSHI_TJS_LINUX` 或 `SHUSHI_TJS_WINDOWS` 指定对应平台的编译器路径。启用 Windows 互操作的 WSL 可以同时设置这两个变量，在一次构建中生成两个平台的产物。

```bash
SHUSHI_TJS_LINUX=/path/to/tjs \
SHUSHI_TJS_WINDOWS=/path/to/tjs.exe \
npm run build:image
```

产物位于 `packages/image/dist/`。

| 支持格式   | Linux x64                    | Windows x64                        |
| ---------- | ---------------------------- | ---------------------------------- |
| SVG 和 PNG | `shushi-image-linux-x64`     | `shushi-image-windows-x64.exe`     |
| PNG        | `shushi-image-png-linux-x64` | `shushi-image-png-windows-x64.exe` |

单独打包 PNG-only 程序时运行 `npm run build:image:png`。构建命令直接打包宏编译和位图绘制模块，并检查依赖清单。程序默认输出 PNG，也接受 `--format png`。

```bash
./shushi-image-png-linux-x64 "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

可执行文件包含 txiki.js 运行时、CanvasKit 和数学字体，目标机器无需另装 JavaScript 运行时。Linux 需要与构建所用 `tjs` 兼容的系统库。中文字体仍需按需另行提供。不同绘图引擎的字体度量和抗锯齿可能有所差异。

数学字体由工作区 `packages/fonts/src/fonts/` 中的 WOFF2 转换为 TTF，许可文件随本包附带。PNG 使用 [Skia CanvasKit](https://skia.org/docs/user/modules/canvaskit/) 绘制与编码。分发单文件程序时应一并保留对应的第三方许可证和源码获取信息，包括 [txiki.js 运行时](https://github.com/saghul/txiki.js/tree/v26.11.0)。
