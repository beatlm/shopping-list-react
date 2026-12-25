/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{html,jsx}"],
  theme: {
    extend: {
      // Definidos en src/index.css, con su versión para modo oscuro
      colors: {
        background: 'var(--background)',
        card: 'var(--card)',
        popover: 'var(--popover)',
        bar: 'var(--bar)',
        fill: 'var(--fill)',
        pressed: 'var(--pressed)',
        separator: 'var(--separator)',
        label: 'var(--label)',
        secondary: 'var(--secondary)',
        tint: 'var(--tint)',
        destructive: 'var(--destructive)',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
