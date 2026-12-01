// "Custom link add-ons": each type has its own icon, field label and example.
const svg = (d, extra) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}{extra}</svg>
);

export const LINK_TYPES = {
  custom: {
    label: 'Website',
    field: 'Web address',
    placeholder: 'yourwebsite.com',
    icon: svg(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" /></>),
  },
  whatsapp: {
    label: 'WhatsApp',
    field: 'WhatsApp number',
    placeholder: '98765 43210',
    icon: svg(<><path d="M4 20l1.3-4A8 8 0 1 1 8 19.2L4 20z" /><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.5l1.2-1.2 1.8.8-.4 1.6c-3.6.4-7.4-3.4-7-7l1.6-.4.8 1.8L9 9.5z" /></>),
  },
  instagram: {
    label: 'Instagram',
    field: 'Instagram username',
    placeholder: '@yourname',
    icon: svg(<><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></>),
  },
  youtube: {
    label: 'YouTube',
    field: 'Channel or video link',
    placeholder: 'youtube.com/@yourchannel',
    icon: svg(<><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.2v5.6l4.8-2.8L10 9.2z" fill="currentColor" /></>),
  },
  email: {
    label: 'Email',
    field: 'Email address',
    placeholder: 'you@example.com',
    icon: svg(<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>),
  },
  phone: {
    label: 'Call',
    field: 'Phone number',
    placeholder: '+91 98765 43210',
    icon: svg(<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />),
  },
  upi: {
    label: 'UPI payment',
    field: 'UPI ID',
    placeholder: 'yourname@okbank',
    icon: svg(<><rect x="3" y="6" width="18" height="12" rx="2.5" /><path d="M7 15l2-6M11 15l2-6 2 6" /><circle cx="17.5" cy="10" r=".5" fill="currentColor" /></>),
  },
  maps: {
    label: 'Location',
    field: 'Address or place name',
    placeholder: 'Connaught Place, New Delhi',
    icon: svg(<><path d="M12 21s-6.5-6-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21z" /><circle cx="12" cy="9.8" r="2.4" /></>),
  },
};

export const linkType = (t) => LINK_TYPES[t] || LINK_TYPES.custom;
