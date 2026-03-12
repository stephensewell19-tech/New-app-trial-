export const COLORS = {
  bgPrimary: '#0f0e17',
  bgSecondary: '#1a1a2e',
  bgTertiary: '#16213e',
  bgCard: '#1e2746',
  bgHover: '#253256',

  accentPrimary: '#e94560',
  accentSecondary: '#0f3460',
  accentGold: '#ffc947',
  accentEmerald: '#2ecc71',
  accentPurple: '#9b59b6',
  accentCyan: '#00d2ff',
  accentOrange: '#ff6b35',

  textPrimary: '#eaeaea',
  textSecondary: '#a0a0b8',
  textMuted: '#6c6c80',

  tileBg: '#2c3e6d',
  tileBorder: '#4a6fa5',
  tileText: '#ffffff',
  tileValue: '#ffc947',

  boardBg: '#1a2744',
  boardCell: '#243352',
  boardCellHover: '#2d4068',
  boardBorder: '#3a5280',

  bonusDw: '#e94560',
  bonusTw: '#ff6b35',
  bonusDl: '#00d2ff',
  bonusTl: '#2ecc71',
  bonusPp: '#9b59b6',
  bonusStar: '#ffc947',
};

export const FONTS = {
  regular: { fontSize: 14, color: COLORS.textPrimary },
  bold: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  small: { fontSize: 12, color: COLORS.textSecondary },
  score: { fontSize: 24, fontWeight: '800', color: COLORS.accentGold },
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
};
