---
title: CLI 图片导出教程
---

# CLI 图片导出教程

用 `shushi-image` 将一段宏源码保存为 SVG 或 PNG 图片。

## 获取命令

可以直接下载对应平台的可执行文件，也可以通过 npm 安装 `shushi-image` 命令。[GitHub Releases](https://github.com/u1in/shushi/releases)

```sh
npm install -g @u1in/shushi-image
```

以下示例用 `shushi-image` 表示命令。使用下载的程序时，把 `shushi-image` 换为实际的可执行文件路径。

## 导出图片

把宏源码放在引号里，作为一个参数传给 `shushi-image`。命令将图片写到标准输出，示例用 `>` 将图片保存到文件。

```sh
shushi-image "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.svg
shushi-image --format png "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

打开 `result.svg` 或 `result.png`，可以看到 `356 + 278 = 634` 的竖式，进位显示在对应数字旁。双格式 CLI 默认输出 SVG。需要切换格式时，使用 `--format svg` 或 `--format png`。

## 下一步

- 从文件读取宏源码、复用导出选项、添加字体或启用宏配色，见[图片导出指南](../guides/macro-image.md)。
- 编写自己的宏源码，见[宏命令快速开始](../macro/快速开始.md)。
