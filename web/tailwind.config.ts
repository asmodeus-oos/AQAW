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
  			foreground: 'var(--foreground)',
  			card: {
  				DEFAULT: 'var(--card)',
  				foreground: 'var(--card-foreground)'
  			},
  			popover: {
  				DEFAULT: 'var(--popover)',
  				foreground: 'var(--popover-foreground)'
  			},
  			primary: {
  				DEFAULT: 'var(--primary)',
  				foreground: 'var(--primary-foreground)'
  			},
  			secondary: {
  				DEFAULT: 'var(--secondary)',
  				foreground: 'var(--secondary-foreground)'
  			},
  			muted: {
  				DEFAULT: 'var(--muted)',
  				foreground: 'var(--muted-foreground)'
  			},
  			accent: {
  				DEFAULT: 'var(--accent)',
  				foreground: 'var(--accent-foreground)'
  			},
  			destructive: {
  				DEFAULT: 'var(--destructive)',
  				foreground: 'var(--destructive-foreground)'
  			},
  			border: 'var(--border)',
  			input: 'var(--input)',
  			ring: 'var(--ring)'
  		},
  		borderRadius: {
  			sm: '0.75rem', /* 12px */
  			md: '1rem',    /* 16px */
  			lg: '1.5rem',  /* 24px */
  			xl: '2rem',    /* 32px */
        '2xl': '2.5rem',
        '3xl': '3.5rem'
  		},
  		fontFamily: {
  			sans: ['SF Pro Display', 'Inter', 'system-ui', 'sans-serif'],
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
  			'premium': '0 1px 2px rgba(0, 0, 0, 0.02), 0 10px 30px -5px rgba(0, 0, 0, 0.03), 0 20px 60px -10px rgba(0, 0, 0, 0.02)',
        'premium-hover': '0 1px 2px rgba(0, 0, 0, 0.02), 0 15px 45px -5px rgba(0, 0, 0, 0.05), 0 30px 80px -10px rgba(0, 0, 0, 0.04)',
  		},
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
