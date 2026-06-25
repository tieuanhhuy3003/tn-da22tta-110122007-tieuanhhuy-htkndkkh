/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    borderRadius: {
      'none': '0px',
      'sm': '0px',
      'DEFAULT': '0px',
      'md': '0px',
      'lg': '0px',
      'xl': '0px',
      '2xl': '0px',
      '3xl': '0px',
      'full': '0px',
    },
    extend: {
      colors: {
        'primary': '#020617',
        'primary-light': '#0f172a',
        'accent': '#6366f1',
        'accent-hover': '#4f46e5',
        'bg-light': '#090d16',
        'bg-muted': '#0d1321',
        'off-white': '#f8fafc',
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
      },
      boxShadow: {
        'hover': '0 20px 40px -5px rgba(99, 102, 241, 0.25), 0 10px 20px -5px rgba(0, 0, 0, 0.3)',
        'accent-hover': '0 20px 40px -5px rgba(99, 102, 241, 0.35)',
      }
    },
  },
  plugins: [],
}
