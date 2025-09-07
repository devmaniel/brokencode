/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      colors: {
        // GitHub Dark Theme Colors
        github: {
          // Canvas colors
          'canvas-default': '#0d1117',
          'canvas-overlay': '#161b22',
          'canvas-inset': '#010409',
          'canvas-subtle': '#21262d',
          
          // Border colors
          'border-default': '#30363d',
          'border-muted': '#21262d',
          'border-subtle': '#484f58',
          
          // Foreground colors
          'fg-default': '#e6edf3',
          'fg-muted': '#7d8590',
          'fg-subtle': '#656d76',
          'fg-on-emphasis': '#ffffff',
          
          // Accent colors
          'accent-fg': '#2f81f7',
          'accent-emphasis': '#1f6feb',
          'accent-muted': 'rgba(56, 139, 253, 0.4)',
          'accent-subtle': 'rgba(56, 139, 253, 0.15)',
          
          // Success colors
          'success-fg': '#3fb950',
          'success-emphasis': '#238636',
          'success-muted': 'rgba(63, 185, 80, 0.4)',
          'success-subtle': 'rgba(63, 185, 80, 0.15)',
          
          // Danger colors
          'danger-fg': '#f85149',
          'danger-emphasis': '#da3633',
          'danger-muted': 'rgba(248, 81, 73, 0.4)',
          'danger-subtle': 'rgba(248, 81, 73, 0.15)',
          
          // Warning colors
          'warning-fg': '#d29922',
          'warning-emphasis': '#9e6a03',
          'warning-muted': 'rgba(187, 128, 9, 0.4)',
          'warning-subtle': 'rgba(187, 128, 9, 0.15)',
          
          // Syntax highlighting colors
          'syntax-comment': '#8b949e',
          'syntax-constant': '#79c0ff',
          'syntax-entity': '#d2a8ff',
          'syntax-keyword': '#ff7b72',
          'syntax-storage': '#ff7b72',
          'syntax-string': '#a5d6ff',
          'syntax-support': '#79c0ff',
          'syntax-variable': '#ffa657',
        },
        
        // Light theme colors (GitHub Light)
        'github-light': {
          'canvas-default': '#ffffff',
          'canvas-overlay': '#f6f8fa',
          'canvas-inset': '#f6f8fa',
          'canvas-subtle': '#f6f8fa',
          
          'border-default': '#d0d7de',
          'border-muted': '#d8dee4',
          'border-subtle': '#d1d9e0',
          
          'fg-default': '#1f2328',
          'fg-muted': '#656d76',
          'fg-subtle': '#6e7781',
          'fg-on-emphasis': '#ffffff',
          
          'accent-fg': '#0969da',
          'accent-emphasis': '#0969da',
          'accent-muted': 'rgba(84, 174, 255, 0.4)',
          'accent-subtle': 'rgba(84, 174, 255, 0.15)',
          
          'success-fg': '#1a7f37',
          'success-emphasis': '#1f883d',
          'success-muted': 'rgba(26, 127, 55, 0.4)',
          'success-subtle': 'rgba(26, 127, 55, 0.15)',
          
          'danger-fg': '#d1242f',
          'danger-emphasis': '#cf222e',
          'danger-muted': 'rgba(255, 129, 130, 0.4)',
          'danger-subtle': 'rgba(255, 129, 130, 0.15)',
          
          'warning-fg': '#9a6700',
          'warning-emphasis': '#bf8700',
          'warning-muted': 'rgba(255, 212, 0, 0.4)',
          'warning-subtle': 'rgba(255, 212, 0, 0.15)',
          
          'syntax-comment': '#6e7781',
          'syntax-constant': '#0550ae',
          'syntax-entity': '#8250df',
          'syntax-keyword': '#cf222e',
          'syntax-storage': '#cf222e',
          'syntax-string': '#0a3069',
          'syntax-support': '#0550ae',
          'syntax-variable': '#953800',
        }
      }
    },
  },
  plugins: [],
};