/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      colors: {
        saffron: {
          50:  '#fff8f0',
          100: '#ffecd3',
          200: '#ffd4a0',
          400: '#ff8c00',
          500: '#e67e00',
          600: '#c86e00',
        },
        navy: {
          900: '#0a1628',
          800: '#112240',
          700: '#1a3254',
          600: '#1e4080',
        }
      }
    },
  },
  plugins: [],
}
