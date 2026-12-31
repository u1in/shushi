import { macroImageDefaults, macroImageFormats } from './options.js'

const readConfig = async (path, io) => {
  let text
  try {
    text = await io.readTextFile(path)
  } catch {
    throw new Error('无法读取配置文件，请检查文件路径。')
  }

  let config
  try {
    config = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('配置文件格式有误，请检查 JSON 语法。')
  }

  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('配置文件应为 JSON 对象。')
  }
  if (Object.keys(config).some((key) => key !== 'format' && key !== 'fontFiles')) {
    throw new Error('配置文件只支持 format 和 fontFiles。')
  }
  if (config.format !== undefined && !macroImageFormats.includes(config.format)) {
    throw new Error('配置中的 format 只支持 svg 或 png。')
  }
  if (
    config.fontFiles !== undefined &&
    (!Array.isArray(config.fontFiles) || config.fontFiles.some((file) => typeof file !== 'string' || !file.trim()))
  ) {
    throw new Error('配置中的 fontFiles 应为字体文件路径数组。')
  }
  return config
}

const main = async (renderImage, { name, formats }, io) => {
  const defaultFormat = formats.includes(macroImageDefaults.format) ? macroImageDefaults.format : formats[0]
  const usage = `用法：${name} [--config 配置文件.json] [--format ${formats.join('|')}] [--font 字体文件] ["宏源码"] > 图片文件\n省略宏源码时从标准输入读取（例如 < 宏文件）。默认格式为 ${defaultFormat}。\n`
  const args = io.args
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    await io.writeOutput(new TextEncoder().encode(usage))
    return
  }
  let configPath
  let format
  let source
  const fontFiles = []
  for (let i = 0; i < args.length; i += 1) {
    const key = args[i]
    const value = args[i + 1]
    if (key === '--' && source === undefined && i === args.length - 2) {
      // 分隔符后的唯一参数按原样作为宏源码。
      source = value
      break
    } else if (key === '--format' && !format && formats.includes(value)) {
      format = value
      i += 1
    } else if (key === '--config' && !configPath && value && !value.startsWith('--')) {
      configPath = value
      i += 1
    } else if (key === '--font' && value && !value.startsWith('--')) {
      fontFiles.push(value)
      i += 1
    } else if (source === undefined && !key.startsWith('--') && key !== '-h') {
      source = key
    } else {
      await io.writeError(`参数有误。${usage}`)
      io.fail()
      return
    }
  }

  let config = {}
  if (configPath) {
    try {
      config = await readConfig(configPath, io)
    } catch (error) {
      await io.writeError(`${error.message}\n`)
      io.fail()
      return
    }
  }

  const outputFormat = format ?? config.format ?? defaultFormat
  if (!formats.includes(outputFormat)) {
    await io.writeError(`此命令支持的图片格式为 ${formats.join(' 或 ')}，请检查配置中的 format。\n`)
    io.fail()
    return
  }
  // 命令行提供字体时覆盖整组配置，只有配置里的相对路径基于配置文件目录。
  const outputFonts = fontFiles.length
    ? fontFiles
    : (config.fontFiles ?? macroImageDefaults.fontFiles).map((file) => io.resolveFromConfig(configPath, file))

  const macro = source ?? (await io.readSource())
  try {
    const image = await renderImage(macro, { format: outputFormat, fontFiles: outputFonts })
    await io.writeOutput(image)
  } catch {
    await io.writeError('生成图片失败，请检查宏命令和字体文件。\n')
    io.fail()
  }
}

/** npm 命令与独立程序共用参数、错误文本和二进制输出协议。 */
export const runImageCli = (renderImage, { name, formats }, io) => {
  return main(renderImage, { name, formats }, io).catch(async () => {
    await io.writeError('生成图片失败，请重试。\n')
    io.fail()
  })
}
