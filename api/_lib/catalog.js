// Prices live on the server so nobody can change them from the browser.
// Prices are in Indian Rupees (INR). price 0 = free.
export const THEMES = [
  { id: 'classic', name: 'Classic', price: 0 },
  { id: 'neel', name: 'Neel Indigo', price: 0 },
  { id: 'holi', name: 'Holi Rang', price: 49 },
  { id: 'mumbai', name: 'Mumbai Monsoon', price: 59 },
  { id: 'kerala', name: 'Kerala Backwaters', price: 69 },
  { id: 'diwali', name: 'Diwali Diya', price: 79 },
  { id: 'mehendi', name: 'Mehendi Night', price: 79 },
  { id: 'madhubani', name: 'Madhubani Art', price: 89 },
  { id: 'rajwada', name: 'Rajasthani Rajwada', price: 99 },
  { id: 'banarasi', name: 'Banarasi Silk', price: 129 },
  { id: 'taj', name: 'Taj Marble', price: 149 },
];

export const findTheme = (id) => THEMES.find((t) => t.id === id);

// "Custom link add-ons": each type turns a simple value into the right link.
export const LINK_TYPES = ['custom', 'whatsapp', 'instagram', 'youtube', 'email', 'phone', 'upi', 'maps'];

export function buildHref(type, rawValue) {
  const value = String(rawValue || '').trim();
  if (!value) throw new Error('Enter a value for this link.');
  switch (type) {
    case 'whatsapp': {
      let digits = value.replace(/\D/g, '');
      if (digits.length === 10) digits = '91' + digits; // assume Indian number
      if (digits.length < 11) throw new Error('Enter a valid WhatsApp number.');
      return `https://wa.me/${digits}`;
    }
    case 'instagram': {
      const handle = value.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/$/, '');
      if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) throw new Error('Enter a valid Instagram username.');
      return `https://instagram.com/${handle}`;
    }
    case 'email':
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('Enter a valid email address.');
      return `mailto:${value}`;
    case 'phone': {
      const phone = value.replace(/[^\d+]/g, '');
      if (phone.replace('+', '').length < 10) throw new Error('Enter a valid phone number.');
      return `tel:${phone}`;
    }
    case 'upi':
      if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(value)) throw new Error('Enter a valid UPI ID, like name@okbank.');
      return `upi://pay?pa=${encodeURIComponent(value)}&cu=INR`;
    case 'maps':
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
    case 'youtube':
    case 'custom':
    default: {
      const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
      try {
        const u = new URL(url);
        if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) throw new Error();
      } catch {
        throw new Error('Enter a valid website address.');
      }
      return url;
    }
  }
}

// Only these schemes are ever used in redirects.
export const SAFE_SCHEME = /^(https?:|mailto:|tel:|upi:)/i;
