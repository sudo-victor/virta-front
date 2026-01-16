import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: 'var(--color-accent)',
        info: 'var(--color-info)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        alert: 'var(--color-alert)',
        base: 'var(--color-base)',
        secondary: 'var(--color-secondary)',
        muted: 'var(--color-muted)',
        disabled: 'var(--color-disabled)',
        outline: 'var(--color-outline)',
        'gray-background': 'var(--color-gray-background)',
        inverted: 'var(--color-inverted)',
      },
      fontFamily: {
        title: ['var(--font-title)'],
        body: ['var(--font-body)'],
      },
    },
  },
}

export default config
