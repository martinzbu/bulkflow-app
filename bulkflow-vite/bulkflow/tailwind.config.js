/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Bricolage Grotesque"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        ink: 'var(--ink)', panel: 'var(--panel)', line: 'var(--line)', bone: 'var(--bone)',
        mute: 'var(--mute)', gold: 'var(--gold)', prot: 'var(--prot)', fat: 'var(--fat)', carb: 'var(--carb)',
      },
    },
  },
  plugins: [],
};
