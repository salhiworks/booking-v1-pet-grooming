/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          200: '#F4EBD9',
          300: '#EBDCBE'
        },
        sand: {
          50: '#F8F4EC',
          100: '#EFE7D5',
          200: '#E3D5B7',
          300: '#D2BD90',
          400: '#BFA269',
          500: '#A78551'
        },
        teal: {
          50: '#EDF7F6',
          100: '#D4ECE9',
          200: '#A9D8D2',
          300: '#7DC0B8',
          400: '#52A69D',
          500: '#318B82',
          600: '#256E67',
          700: '#1E5852',
          800: '#1A463F',
          900: '#143631'
        },
        coral: {
          50: '#FDF1ED',
          100: '#FBDED2',
          200: '#F7BDA9',
          300: '#F19880',
          400: '#E97456',
          500: '#DC5535',
          600: '#BB492D' // error text on coral-50 (4.6:1)
        },
        ink: {
          900: '#1A1814',
          800: '#2A2620',
          700: '#3D3830',
          600: '#544E44',
          500: '#736B5F',
          400: '#9B9388',
          300: '#C2BBB0'
        }
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 54, 49, 0.04), 0 4px 16px rgba(20, 54, 49, 0.06)',
        warm: '0 8px 30px rgba(167, 133, 81, 0.12)',
        card: '0 1px 0 rgba(20, 54, 49, 0.04), 0 12px 40px -12px rgba(20, 54, 49, 0.18)',
        ring: '0 0 0 4px rgba(125, 192, 184, 0.25)'
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.1 0 0 0 0 0.1 0 0 0 0 0.1 0 0 0 0.08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        }
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        fadeUp: 'fadeUp 0.6s ease-out forwards',
        shimmer: 'shimmer 2s linear infinite'
      }
    }
  },
  plugins: []
}
