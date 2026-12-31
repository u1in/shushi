---
title: 将宏导出为 SVG 或 PNG
---

# 将宏导出为 SVG 或 PNG

`shushi-image` 接收一个宏源码参数，从标准输出写出图片字节。错误写入标准错误，并返回非零退出码。第一次使用可从[CLI 图片导出教程](../tutorials/cli.md)开始。

## 选择格式

双格式 CLI 默认输出 SVG，可用 `--format svg` 或 `--format png` 指定格式。仅支持 PNG 的程序默认输出 PNG，也接受 `--format png`。运行 `shushi-image --help` 可以查看参数。

## 从标准输入读取宏

省略宏源码参数时，CLI 从标准输入读取 UTF-8 宏源码。可以重定向已有的宏文件，也可以把上一个命令的输出通过管道传给 CLI。

```sh
shushi-image < macro.txt > result.svg
```

传入宏源码参数时，命令直接使用该参数。若源码以 `--` 开头，可把所有选项放在前面，并在宏参数前加上单独的 `--`。

## 复用导出选项

将以下内容保存为 UTF-8 文件 `image.json`。

```json
{
  "format": "png"
}
```

```sh
shushi-image --config image.json "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

| 字段        | 值                             | 默认值                                        |
| ----------- | ------------------------------ | --------------------------------------------- |
| `format`    | `svg` 或 `png`                 | 双格式程序为 `svg`，仅支持 PNG 的程序为 `png` |
| `fontFiles` | PNG 使用的附加字体文件路径数组 | `[]`                                          |

显式的 `--format` 覆盖配置中的 `format`。命令中有一个或多个 `--font` 时，这些路径覆盖配置中的整组 `fontFiles`。

## 为 PNG 添加字体

PNG 使用内置数学字体。需要显示内置字体缺少的字符时，可用 `--font` 指定包含相应字符的 TTF、OTF 或 TTC 文件。可以重复传入该参数。

```sh
shushi-image --format png --font "fonts/extra.ttf" "3,5,6;+,[2,RB(1)],[7,RB(1)],8;LN;6,3,4;" > result.png
```

也可以把字体路径保存到配置的 `fontFiles` 中。

```json
{
  "format": "png",
  "fontFiles": ["fonts/extra.ttf"]
}
```

配置里的相对路径从配置文件所在目录解析，`--font` 的相对路径从当前工作目录解析。SVG 会嵌入当前使用的内置数学字体，其他字符由查看器的字体处理。

## 使用宏配色

文字、线条和厂字弯默认绘制为黑色。需要内置配色时，在完整 `GRID` 宏中写入 `KV(autoColor, true)`。宏中显式指定的颜色或样式按宏规则生效，开启辅助网格时使用辅助线样式。写法见[宏语言参考](../macro/快速开始.md)。
