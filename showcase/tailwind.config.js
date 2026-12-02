import preset from '../tailwind.preset.js'

/** @type {import('tailwindcss').Config} */
export default {
  relative: true,
  presets: [preset],
  content: ['./**/*.{vue,ts,html}', '../src/**/*.{vue,ts}'],
  theme: {
    extend: {}
  },
  plugins: []
}
