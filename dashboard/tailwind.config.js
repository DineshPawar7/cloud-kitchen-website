export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          400: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        charcoal: {
          50: '#f8f7f4',
          100: '#eceae3',
          200: '#d9d6cd',
          400: '#9f9a8c',
          500: '#7a7464',
          600: '#5f594b',
          700: '#4a453a',
          800: '#2e2b24',
          900: '#1c1a15',
          950: '#0f0e0b',
        },
      },
      boxShadow: {
        card: '0 4px 20px rgba(0,0,0,0.05)',
        'card-hover': '0 6px 30px rgba(0,0,0,0.08)',
      },
      fontFamily: {
        body: ['Inter', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};