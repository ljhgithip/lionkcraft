/** @type {import('tailwindcss').Config} */

/**
 * 语义化色板 —— 所有颜色都是 token，不是字面色值。
 * 真实色值只存在于 src/index.css 的 :root 变量中，
 * 因此改主题只需改 index.css 一处，工具类与组件类同步生效。
 */
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx,vue,svelte,html}'],
  theme: {
    extend: {
      colors: {
        // 主色：深海军蓝
        navy: {
          900: token('navy-900'),
          800: token('navy-800'),
          700: token('navy-700'),
          600: token('navy-600'),
        },
        // 强调色：金（全站占比 < 15%，只用于强调）
        gold: {
          500: token('gold-500'),
          400: token('gold-400'),
          300: token('gold-300'),
          200: token('gold-200'),
        },
        // 高级灰
        slate: {
          50: token('slate-50'),
          100: token('slate-100'),
          400: token('slate-400'),
          600: token('slate-600'),
          900: token('slate-900'),
        },
        // 背景 / 表面
        surface: {
          base: token('surface-base'),
          DEFAULT: token('surface'),
          raised: token('surface-raised'),
        },
      },
      fontFamily: {
        // 正文：无衬线
        sans: [
          '"Inter"',
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'system-ui',
          'sans-serif',
        ],
        // 标题：衬线
        serif: ['"Noto Serif SC"', 'Georgia', '"Songti SC"', '"SimSun"', 'serif'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        card: 'inset 0 1px 0 rgb(var(--color-slate-50) / 0.06), inset 0 0 32px rgb(var(--color-gold-500) / 0.06), 0 24px 60px -34px rgb(var(--color-slate-900) / 0.95)',
        'card-hover':
          'inset 0 1px 0 rgb(var(--color-slate-50) / 0.09), inset 0 0 40px rgb(var(--color-gold-500) / 0.1), 0 32px 72px -34px rgb(var(--color-slate-900) / 1)',
        'glow-gold': '0 18px 44px -20px rgb(var(--color-gold-500) / 0.6)',
        'inset-gold': 'inset 0 0 24px rgb(var(--color-gold-500) / 0.12)',
      },
      ringColor: {
        DEFAULT: token('gold-400'),
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
