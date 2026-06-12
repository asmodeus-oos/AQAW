import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			background: 'var(--background)',
  			surface: 'var(--surface)',
  			primary: {
  				DEFAULT: '#111827',
  				foreground: '#FFFFFF'
  			},
  			secondary: {
  				DEFAULT: '#F3F4F6',
  				foreground: '#111827'
  			},
        info: 'var(--info)',
        success: 'var(--success)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
  			border: 'var(--border)',
        textPrimary: 'var(--text-primary)',
        textSecondary: 'var(--text-secondary)'
  		},
  		borderRadius: {
  			sm: '8px',
  			md: '12px',
  			lg: '16px',
  			xl: '20px',
        '2xl': '24px',
        '3xl': '32px'
  		},
  		fontFamily: {
  			sans: ['Inter', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
  		},
      spacing: {
        '0': '0px',
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
      },
  		boxShadow: {
  			'sm': '0 1px 2px rgba(0,0,0,0.04)',
        'md': '0 4px 12px -2px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.02)',
        'lg': '0 12px 24px -4px rgba(0,0,0,0.06), 0 4px 8px -2px rgba(0,0,0,0.04)',
        'ring': '0 0 0 3px rgba(37, 99, 235, 0.15)'
  		},
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
