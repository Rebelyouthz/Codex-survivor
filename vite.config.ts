import { execSync } from 'node:child_process'
import { defineConfig, type Plugin } from 'vite'

// Every build gets an id. The page compares its own id with ./version.json so a
// player on a stale cached copy is moved to the newest build from the menu.
function revision() {
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return 'local'
  }
}
const stamp = new Date()
const build = revision() + '-' + stamp.getTime().toString(36)
const date = stamp.toISOString().slice(0, 10)

function versionFile(): Plugin {
  return {
    name: 'version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build, date }) + '\n' })
    },
  }
}

export default defineConfig(({ command }) => ({
  define: {
    __BUILD__: JSON.stringify(command === 'build' ? build : 'dev'),
    __BUILD_DATE__: JSON.stringify(date),
  },
  plugins: [versionFile()],
}))
