// app/utils/theme.js
export const COLORS = {
  // Backgrounds
  bg:           'F5F7FF',
  bgSurface:    'FFFFFF',
  bgCard:       'FFFFFF',
  bgInput:      'F0F2FF',
  bgModal:      'FFFFFF',

  // Borders
  border:       'E0E4FF',
  borderLight:  'EEF0FF',

  // Brand
  accent:       '5B5BD6',
  accentLight:  '7B7BE8',
  accentDark:   '4040B8',
  accentGlow:   'rgba(91,91,214,0.12)',

  // Status
  green:        '00A896',
  greenLight:   'rgba(0,168,150,0.12)',
  red:          'FF5A5A',
  redLight:     'rgba(255,90,90,0.12)',
  amber:        'F59E0B',
  amberLight:   'rgba(245,158,11,0.12)',
  blue:         '4ECDC4',

  // Text
  textPrimary:  '1A1A2E',
  textSecondary:'5A5A8A',
  textMuted:    'AAAACC',
  textWhite:    'FFFFFF',

  // Chat bubbles
  userBubble:   '5B5BD6',
  aiBubble:     'F0F2FF',

  // Recording
  recording:    'FF5A5A',

  // Gradient
  gradientStart:'5B5BD6',
  gradientEnd:  '4ECDC4',
};

export const RADIUS = {
  sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, full: 999,
};

export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
};

export const SHADOWS = {
  card: {
    shadowColor: '5B5BD6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  button: {
    shadowColor: '5B5BD6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
};
