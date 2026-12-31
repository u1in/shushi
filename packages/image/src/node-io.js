import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

export const nodeIo = {
  args: process.argv.slice(2),
  readTextFile: (path) => readFile(path, 'utf8'),
  resolveFromConfig: (configPath, path) => resolve(dirname(configPath), path),
  readSource: async () => {
    const chunks = []
    for await (const chunk of process.stdin) chunks.push(chunk)
    return Buffer.concat(chunks).toString('utf8')
  },
  writeOutput: (bytes) => process.stdout.write(bytes),
  writeError: (message) => process.stderr.write(message),
  fail: () => {
    process.exitCode = 1
  },
}
