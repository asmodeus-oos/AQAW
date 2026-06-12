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
  			background: '#F5F7FA',
  			surface: '#FFFFFF',
  			primary: '#111827',
  			secondary: '#6B7280',
  			border: '#E5E7EB',
  			accent: {
  				DEFAULT: '#3B82F6', // Standard blue accent
  				foreground: '#FFFFFF'
  			}
  		},
  		borderRadius: {
  			input: '16px',
  			button: '16px',
  			card: '24px',
  			dialog: '28px',
  			sheet: '32px'
  		},
  		fontFamily: {
  			sans: ['var(--font-sf-pro)', 'Inter', 'sans-serif'],
  		},
  		boxShadow: {
  			'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 10px -2px rgba(0, 0, 0, 0.03)',
  		},
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
