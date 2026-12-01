// How each Linktree theme looks. Prices are kept on the server (api/_lib/catalog.js).
// Every theme is pure CSS — gradients and patterns, no image files needed.

const ROZHA = "'Rozha One', Georgia, serif";
const YATRA = "'Yatra One', 'Baloo 2', sans-serif";
const BALOO = "'Baloo 2', system-ui, sans-serif";

export const THEME_STYLES = {
  classic: {
    name: 'Classic',
    story: 'Clean and simple. Works for everyone.',
    bg: '#F3F4F9',
    text: '#15172E', sub: '#4A4D68',
    btnBg: '#FFFFFF', btnText: '#15172E', btnBorder: '1.5px solid #15172E', radius: '12px', shadow: 'none',
    featBg: '#15172E', featText: '#FFFFFF',
    head: BALOO,
  },
  neel: {
    name: 'Neel Indigo',
    story: 'Deep indigo, dyed the old way.',
    bg: 'radial-gradient(circle at 80% 0%, rgba(244,163,0,.18), transparent 40%), linear-gradient(165deg, #1B1F4B, #2B3486)',
    text: '#FFFFFF', sub: '#C9CDF2',
    btnBg: 'rgba(255,255,255,.08)', btnText: '#FFFFFF', btnBorder: '1px solid rgba(255,255,255,.35)', radius: '12px', shadow: 'none',
    featBg: '#F4A300', featText: '#1B1F4B',
    head: BALOO,
  },
  holi: {
    name: 'Holi Rang',
    story: 'Gulal in every colour, thrown wide.',
    bg: 'radial-gradient(circle at 12% 18%, rgba(255,64,150,.55), transparent 32%), radial-gradient(circle at 88% 12%, rgba(255,205,40,.6), transparent 30%), radial-gradient(circle at 85% 80%, rgba(20,190,170,.45), transparent 34%), radial-gradient(circle at 10% 88%, rgba(120,60,240,.4), transparent 32%), #FFFFFF',
    text: '#3A0D2E', sub: '#6E3A5E',
    btnBg: '#FFFFFF', btnText: '#3A0D2E', btnBorder: '2px solid #3A0D2E', radius: '999px', shadow: '0 4px 0 #FF4096',
    featBg: '#FF4096', featText: '#FFFFFF',
    head: YATRA,
  },
  mumbai: {
    name: 'Mumbai Monsoon',
    story: 'Rain on the sea face, a yellow-top taxi waiting.',
    bg: 'repeating-linear-gradient(100deg, rgba(255,255,255,.07) 0 2px, transparent 2px 15px), linear-gradient(180deg, #3D4F63, #1F2A36)',
    text: '#EAF2F8', sub: '#AFC3D3',
    btnBg: 'rgba(255,255,255,.1)', btnText: '#EAF2F8', btnBorder: '1px solid rgba(255,255,255,.3)', radius: '6px', shadow: 'none',
    featBg: '#F2C14E', featText: '#1A1A1A',
    head: BALOO,
  },
  kerala: {
    name: 'Kerala Backwaters',
    story: 'Coconut palms over still green water.',
    bg: 'radial-gradient(ellipse at 50% 115%, rgba(120,220,210,.4), transparent 55%), linear-gradient(180deg, #0F4D3A 0%, #1B6B52 55%, #1C7C8C 100%)',
    text: '#F0FFF8', sub: '#BFE6D6',
    btnBg: '#F0FFF8', btnText: '#0F4D3A', btnBorder: '0', radius: '14px', shadow: '0 3px 0 rgba(0,0,0,.18)',
    featBg: '#E9C46A', featText: '#0F3D2E',
    head: BALOO,
  },
  diwali: {
    name: 'Diwali Diya',
    story: 'A night sky full of diyas.',
    bg: 'radial-gradient(circle, rgba(255,200,90,.9) 0 1.4px, transparent 2.4px) 0 0 / 26px 26px, radial-gradient(ellipse at 50% 0%, #7A1F3D, #2A0A1F 70%)',
    text: '#FFE9B8', sub: '#E9C38A',
    btnBg: 'linear-gradient(180deg, #FFC24A, #FF8C1A)', btnText: '#2A0A1F', btnBorder: '0', radius: '999px', shadow: '0 0 18px rgba(255,170,60,.35)',
    featBg: '#FFF3D6', featText: '#7A1F3D',
    head: YATRA,
  },
  mehendi: {
    name: 'Mehendi Night',
    story: 'Henna dots and a sangeet that runs late.',
    bg: 'radial-gradient(circle, rgba(193,140,70,.35) 1px, transparent 1.7px) 0 0 / 14px 14px, #2D3A1E',
    text: '#F3E3C3', sub: '#CDB892',
    btnBg: 'transparent', btnText: '#F3E3C3', btnBorder: '1.5px solid #C18C46', radius: '999px', shadow: 'none',
    featBg: '#C18C46', featText: '#2D3A1E',
    head: YATRA,
  },
  madhubani: {
    name: 'Madhubani Art',
    story: 'Bold ink borders from Mithila walls.',
    bg: 'linear-gradient(135deg, #C0392B 25%, transparent 25%) -10px 0 / 20px 20px repeat-x, linear-gradient(225deg, #C0392B 25%, transparent 25%) -10px 0 / 20px 20px repeat-x, linear-gradient(45deg, #1D1D1D 25%, transparent 25%) -10px 100% / 20px 20px repeat-x, linear-gradient(315deg, #1D1D1D 25%, transparent 25%) -10px 100% / 20px 20px repeat-x, #F7ECD6',
    text: '#1D1D1D', sub: '#5A4A3A',
    btnBg: '#FFFFFF', btnText: '#1D1D1D', btnBorder: '2px solid #1D1D1D', radius: '4px', shadow: '4px 4px 0 #C0392B',
    featBg: '#1D1D1D', featText: '#F7ECD6',
    head: ROZHA,
  },
  rajwada: {
    name: 'Rajasthani Rajwada',
    story: 'Jaali screens and jharokha arches.',
    bg: 'repeating-linear-gradient(45deg, rgba(255,255,255,.09) 0 2px, transparent 2px 16px), repeating-linear-gradient(-45deg, rgba(255,255,255,.09) 0 2px, transparent 2px 16px), linear-gradient(180deg, #E2572B, #C2185B)',
    text: '#FFF4E0', sub: '#FFD8C2',
    btnBg: '#FFF4E0', btnText: '#8A1538', btnBorder: '2px solid #F4B942', radius: '22px 22px 6px 6px', shadow: 'none',
    featBg: '#F4B942', featText: '#5C0E26',
    head: ROZHA,
  },
  banarasi: {
    name: 'Banarasi Silk',
    story: 'Rani pink silk with gold zari threads.',
    bg: 'repeating-linear-gradient(90deg, rgba(240,190,80,.16) 0 1px, transparent 1px 22px), linear-gradient(135deg, #6A0F3C, #9C1458 60%, #6A0F3C)',
    text: '#FFE7A8', sub: '#F0C9A0',
    btnBg: 'rgba(0,0,0,.18)', btnText: '#FFE7A8', btnBorder: '1px solid #E6B450', radius: '3px', shadow: 'none',
    featBg: 'linear-gradient(90deg, #C8962E, #F3D27A, #C8962E)', featText: '#4A0828',
    head: ROZHA,
  },
  taj: {
    name: 'Taj Marble',
    story: 'White marble, soft veins, a quiet dome.',
    bg: 'radial-gradient(ellipse at 20% 30%, rgba(170,170,185,.28), transparent 40%), radial-gradient(ellipse at 80% 70%, rgba(205,190,165,.3), transparent 45%), linear-gradient(180deg, #FFFFFF, #ECEEF2)',
    text: '#2A2F3A', sub: '#626877',
    btnBg: '#FFFFFF', btnText: '#2A2F3A', btnBorder: '1px solid #C9B78A', radius: '30px 30px 8px 8px', shadow: '0 2px 10px rgba(42,47,58,.08)',
    featBg: '#2A2F3A', featText: '#F1E6C8',
    head: ROZHA,
  },
};

export const themeStyle = (id) => THEME_STYLES[id] || THEME_STYLES.classic;

// CSS variables used by .lt-page (see styles.css)
export function themeVars(id) {
  const t = themeStyle(id);
  return {
    background: t.bg,
    '--lt-text': t.text,
    '--lt-sub': t.sub,
    '--lt-btn-bg': t.btnBg,
    '--lt-btn-text': t.btnText,
    '--lt-btn-border': t.btnBorder,
    '--lt-radius': t.radius,
    '--lt-shadow': t.shadow,
    '--lt-feat-bg': t.featBg,
    '--lt-feat-text': t.featText,
    '--lt-head': t.head,
  };
}
