#!/usr/bin/env node
import { renderMacroPng } from './png.js'
import { runImageCli } from './cli-io.js'
import { nodeIo } from './node-io.js'

runImageCli(renderMacroPng, { name: 'shushi-image-png', formats: ['png'] }, nodeIo)
