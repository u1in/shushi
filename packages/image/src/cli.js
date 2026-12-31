#!/usr/bin/env node
import { renderMacroImage } from './index.js'
import { runImageCli } from './cli-io.js'
import { nodeIo } from './node-io.js'
import { macroImageFormats } from './options.js'

runImageCli(renderMacroImage, { name: 'shushi-image', formats: macroImageFormats }, nodeIo)
