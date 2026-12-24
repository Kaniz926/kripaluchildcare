// Three light colour combinations. Change DEFAULT to pick the one everybody sees.
// Any of them can be previewed by adding ?color=1, ?color=2 or ?color=3 to the address.
export const DEFAULT = 1
const base = { '--paper': '#ffffff', '--panel': '#ffffff', '--urgent': '#d3173f' }
export const themes = {
  1: { // Sky blue, sunshine yellow, cherry red
    css: { ...base, '--ink': '#123064', '--red': '#d91c42', '--hot': '#b80f38', '--chip': '#e6f4ff', '--line': '#c3def2', '--path': '#fff3bf', '--vac': 'linear-gradient(120deg,#d3eeff,#e8e2ff)', '--when': 'linear-gradient(115deg,#ffe07a,#ffcbd9)', '--faq': '#dff7e5' },
    fields: [['#cdebff', '#fff8d2', '#a3dbff'], ['#ffe1ea', '#ffffff', '#ffc4d6'], ['#dff2ff', '#ffffff', '#a9dcff'], ['#fff2bd', '#ffffff', '#ffdf7a'], ['#d9f7df', '#fffbd0', '#a6ecb8'], ['#cdebff', '#fffbe0', '#a3dbff']],
  },
  2: { // Rose pink, peach, lavender: the clinic's prescription colours, lighter
    css: { ...base, '--ink': '#4a0d2b', '--red': '#d11a45', '--hot': '#b30f3c', '--chip': '#ffeaf0', '--line': '#f3cdd8', '--path': 'linear-gradient(115deg,#ffeeda,#ffe0ea)', '--vac': 'linear-gradient(120deg,#ffe2ec,#e9dfff)', '--when': 'linear-gradient(115deg,#ffb3c6,#ffe3a1)', '--faq': '#e3f4ff' },
    fields: [['#ffe0e7', '#fff2c4', '#ffc0cf'], ['#efe5ff', '#ffffff', '#d6c2ff'], ['#fff0e0', '#ffffff', '#ffd3ae'], ['#e0f3ff', '#ffffff', '#b5e0ff'], ['#e2f8e6', '#fffbd0', '#b2edc2'], ['#ffe0e7', '#fff6dc', '#ffc0cf']],
  },
  3: { // Mint green, orange, lemon
    css: { ...base, '--ink': '#0b3b3c', '--red': '#c93f0a', '--hot': '#a93207', '--chip': '#e2f8f1', '--line': '#bfe6da', '--path': '#fff0c9', '--vac': 'linear-gradient(120deg,#cff3ff,#d3f8e2)', '--when': 'linear-gradient(115deg,#9cecd2,#ffe896)', '--faq': '#ffead6' },
    fields: [['#d0f6ea', '#fff0b8', '#a0ecd5'], ['#ffe9d6', '#ffffff', '#ffcfa6'], ['#e0f4ff', '#ffffff', '#b0e0fb'], ['#fff4c4', '#ffffff', '#ffe284'], ['#dcf8d8', '#ffffff', '#aeeea6'], ['#d0f6ea', '#fffbe0', '#a0ecd5']],
  },
}
export const theme = themes[new URLSearchParams(location.search).get('color')] || themes[DEFAULT]
for (const [k, v] of Object.entries(theme.css)) document.documentElement.style.setProperty(k, v)
document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.fields[0][0])
export const field = i => ({ 'data-field': theme.fields[i][0], 'data-glow': theme.fields[i][1], 'data-edge': theme.fields[i][2], style: { '--f': theme.fields[i][0] } })
