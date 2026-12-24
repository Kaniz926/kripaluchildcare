import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// `npm run build` makes dist/ for hosting. `npm run single` makes one self-contained HTML file to send for approval.
const single = {
  name: 'single-file', enforce: 'post',
  generateBundle: { order: 'post', handler(_, b) {
    const html = b['index.html']
    for (const [k, f] of Object.entries(b)) {
      if (k.endsWith('.css')) { html.source = html.source.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${f.source}</style>`); delete b[k] }
      if (k.endsWith('.js')) { html.source = html.source.replace(/<script type="module"[^>]*><\/script>/, '').replace('</body>', () => `<script type="module">${f.code.replaceAll('</script', '<\\/script')}</script></body>`); delete b[k] }
    }
  } },
}
export default defineConfig(({ mode }) => ({ base: './', plugins: [react(), mode === 'single' && single], build: { chunkSizeWarningLimit: 1600, ...(mode === 'single' && { outDir: 'single', assetsInlineLimit: 1e8, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true } } }) } }))
