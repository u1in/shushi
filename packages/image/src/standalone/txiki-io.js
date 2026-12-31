import path from 'tjs:path'

const encoder = new TextEncoder()
export const txikiIo = {
  args: globalThis.tjs.args.slice(1),
  readTextFile: async (file) => new TextDecoder().decode(await globalThis.tjs.readFile(file)),
  resolveFromConfig: (configPath, file) => path.resolve(path.dirname(configPath), file),
  readSource: () => new Response(globalThis.tjs.stdin).text(),
  writeOutput: (bytes) => globalThis.tjs.stdout.getWriter().write(bytes),
  writeError: (message) => globalThis.tjs.stderr.getWriter().write(encoder.encode(message)),
  fail: () => globalThis.tjs.exit(1),
}
