// VS Code can open terminals in "c:\..." while Node resolves "C:\...". Vitest then loads itself twice and
// fails to start, so normalise the folder's spelling before launching it.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
const cwd = realpathSync.native(process.cwd()).replace(/^[a-z]:/, d => d.toUpperCase())
const r = spawnSync(process.execPath, [cwd + '/node_modules/vitest/vitest.mjs', 'run', ...process.argv.slice(2)], { cwd, stdio: 'inherit' })
process.exit(r.status ?? 1)
