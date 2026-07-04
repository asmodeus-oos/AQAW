export const tokens = {
  colors: {
    light: {
      background: '#F2F2F7',
      surface: {
        primary: '#FFFFFF',
        secondary: '#F2F2F7',
        tertiary: '#E5E5EA',
      },
      text: {
        primary: '#000000',
        secondary: '#8E8E93',
      },
      border: '#C6C6C8',
      brand: {
        primary: '#007AFF',
        primaryForeground: '#FFFFFF',
        secondary: '#5856D6',
        accent: '#5AC8FA',
      },
      feedback: {
        success: '#34C759',
        warning: '#FF9500',
        danger: '#FF3B30',
        info: '#007AFF',
      }
    },
    dark: {
      background: '#000000',
      surface: {
        primary: '#1C1C1E',
        secondary: '#2C2C2E',
        tertiary: '#3A3A3C',
      },
      text: {
        primary: '#FFFFFF',
        secondary: '#EBEBF599',
      },
      border: '#38383A',
      brand: {
        primary: '#0A84FF',
        primaryForeground: '#FFFFFF',
        secondary: '#5E5CE6',
        accent: '#64D2FF',
      },
      feedback: {
        success: '#30D158',
        warning: '#FF9F0A',
        danger: '#FF453A',
        info: '#0A84FF',
      }
    }
  },
  spacing: {
    0: '0px',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
  },
  typography: {
    display: { size: '40px', weight: 800, lineHeight: 1.1, letterSpacing: '-0.04em' },
    h1: { size: '28px', weight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' },
    h2: { size: '22px', weight: 700, lineHeight: 1.3, letterSpacing: '-0.015em' },
    h3: { size: '20px', weight: 600, lineHeight: 1.4, letterSpacing: '-0.01em' },
    body: { size: '17px', weight: 400, lineHeight: 1.4, letterSpacing: '-0.022em' },
    caption: { size: '13px', weight: 400, lineHeight: 1.4, letterSpacing: '-0.008em' },
    label: { size: '13px', weight: 600, lineHeight: 1.3, letterSpacing: '0.06em' },
  },
  radius: {
    sm: '8px',
    base: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    full: '9999px',
  },
  elevation: {
    1: '0 1px 3px rgba(0,0,0,0.1)',
    2: '0 4px 6px rgba(0,0,0,0.1)',
    3: '0 10px 15px rgba(0,0,0,0.1)',
    4: '0 20px 25px rgba(0,0,0,0.1)',
    5: '0 25px 50px rgba(0,0,0,0.12)',
  },
  motion: {
    duration: {
      fast: '150ms',
      normal: '250ms',
      slow: '400ms',
      spring: '300ms',
    },
    easing: {
      standard: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    }
  }
};
