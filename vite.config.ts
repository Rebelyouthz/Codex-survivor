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

/** The first file is small. Tell the browser about the large ones at once, instead of after it has read the first. */
function earlyWord(): Plugin {
  return {
    name: 'early-word',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html, { bundle,filename }) => {
        if(!filename.endsWith('index.html')) return html
        const large = Object.values(bundle ?? {}).filter((file) => file.type === 'chunk' && !file.isEntry)
        const links = large.map((file) => `<link rel="modulepreload" crossorigin href="./${file.fileName}">`)
        return html.replace('</head>', links.map((link) => '  ' + link + '\n  ').join('') + '</head>')
      },
    },
  }
}

// The offline edition is one file that opens from a disk, where a page may not fetch its own parts.
const offline = process.env.EDITION === 'offline'

export default defineConfig(({ command }) => ({
  define: {
    __BUILD__: JSON.stringify(command === 'build' ? build : 'dev'),
    __BUILD_DATE__: JSON.stringify(date),
    __ONE_FILE__: JSON.stringify(offline),
  },
  plugins: offline ? [] : [versionFile(), earlyWord()],
  build: offline
    ? {
        outDir: 'dist/offline',
        copyPublicDir: false,
        chunkSizeWarningLimit: 3000,
        rollupOptions: { output: { inlineDynamicImports: true } },
      }
    : {
        chunkSizeWarningLimit: 2000,
        rollupOptions: {
          // Demo entry points remain available only to local development tools.
          input: ['index.html'],
          output: {
            // The library stays the same from one release to the next, and so does the copy the browser kept.
            manualChunks: (id) => (id.includes('/node_modules/three/') ? 'three' : undefined),
          },
        },
      },
}))
