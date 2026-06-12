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
  			surface: {
          DEFAULT: 'var(--surface-primary)',
          secondary: 'var(--surface-secondary)'
        },
  			primary: {
  				DEFAULT: 'var(--primary)',
  				foreground: 'var(--primary-foreground)'
  			},
  			secondary: 'var(--secondary)',
        accent: 'var(--accent)',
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
        '20': '80px',
        '24': '96px',
      },
  		boxShadow: {
  			'soft': '0 2px 10px -2px rgba(0, 0, 0, 0.02), 0 8px 30px -4px rgba(0, 0, 0, 0.04)',
        'soft-hover': '0 4px 14px -2px rgba(0, 0, 0, 0.03), 0 12px 40px -4px rgba(0, 0, 0, 0.08)',
        'float': '0 12px 40px -8px rgba(0, 0, 0, 0.08), 0 4px 12px -3px rgba(0, 0, 0, 0.04)',
  		},
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
