export const ROOM_COORDINATES: Record<number, Record<string, { x: number; y: number }>> = {
  0: {
    stage: { x: 0.2, y: 0.3 },
    bar: { x: 0.5, y: 0.7 },
    backstage: { x: 0.8, y: 0.3 },
    dressing_room: { x: 0.5, y: 0.2 },
  },
  1: {
    counter: { x: 0.3, y: 0.6 },
    backroom: { x: 0.7, y: 0.3 },
    vault: { x: 0.8, y: 0.7 },
    alley: { x: 0.2, y: 0.2 },
  },
  2: {
    lobby: { x: 0.2, y: 0.7 },
    mahjong_hall: { x: 0.5, y: 0.35 },
    security_office: { x: 0.8, y: 0.7 },
    vip_room: { x: 0.5, y: 0.8 },
  },
  3: {
    hallway: { x: 0.5, y: 0.5 },
    server_room: { x: 0.2, y: 0.25 },
    control_room: { x: 0.8, y: 0.25 },
    generator_room: { x: 0.5, y: 0.8 },
  },
  4: {
    helipad: { x: 0.5, y: 0.5 },
    crane: { x: 0.2, y: 0.25 },
    control_tower: { x: 0.8, y: 0.25 },
    catwalk: { x: 0.5, y: 0.8 },
  },
};

export const THEME_COLORS = {
  primary: '#00F3FF', // Cyber neon blue
  secondary: '#FF0055', // Cyber neon red/pink
  darkBg: '#0A0B0E', // Dark space background
  cardBg: '#13161F', // Deep navy gray
  textMain: '#FFFFFF',
  textMuted: '#8E9AA8',
  accent: '#A020F0', // Purple neon
  success: '#39FF14', // Neon green
  warning: '#FFEA00', // Neon yellow
};
