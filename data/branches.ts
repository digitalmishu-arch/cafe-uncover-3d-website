// Branch snapshot from public listings, 25 Dec 2026. Confirm hours/phones with the cafe.
export type Branch = {
  id: string; tag: string; name: string; short: string; image: string; desc: string;
  address: string; hours: string; cost: string; best: string; phone: string;
  call: string; directions: string; ratings: string[]; accent: string;
};
export const WHATSAPP = '919310431335';
export const BRANCHES: Branch[] = [
  {
    id: 'sector12', tag: 'Flagship', name: 'Cafe Uncover — Sector 12', short: 'Sector 12',
    image: '/assets/patio.jpg', accent: '#e23b2e',
    desc: 'The original: brick walls, pink floral corners, a leafy patio and live-music evenings. Three kitchens, one long table, pets under it.',
    address: 'Plot 14, Block A, Sector 12, Dwarka, New Delhi 110078',
    hours: 'Daily from 12 noon · till 10:30–11:30 pm', cost: '₹1,300–₹1,500 for two',
    best: 'Birthdays, family lunches, date nights, pets', phone: '+91 77019 36379',
    call: 'tel:+917701936379',
    directions: 'https://www.google.com/maps/search/?api=1&query=Cafe+Uncover+Sector+12+Dwarka',
    ratings: ['Google 4.6★ · 7,904', 'Zomato 4.4★ dining', 'Swiggy 4.6★ · 8,188', 'District 4.4★'],
  },
  {
    id: 'sector13', tag: 'Open-air', name: 'Uncover — Sector 13', short: 'Sector 13',
    image: '/assets/interior2.jpg', accent: '#f2c14e',
    desc: 'The stylised Sector 13 sibling: décor made for photos, open-air seating and the same swing from honey chilli potato to mac n cheese.',
    address: 'Sector 13 Main Road, Dwarka, New Delhi 110078',
    hours: 'Daily 12 noon – 11:30 pm', cost: 'Moderate · cafe pricing',
    best: 'Dates, family gatherings, group hangs', phone: '+91 77019 36379',
    call: 'tel:+917701936379',
    directions: 'https://www.google.com/maps/search/?api=1&query=Uncover+Sector+13+Dwarka',
    ratings: ['Open-air seating', 'Known for mac n cheese', 'Honey chilli potato', 'Crispy corn'],
  },
  {
    id: 'avenue', tag: 'Sister venue', name: 'Uncover Avenue · ESAK', short: 'Uncover Avenue',
    image: '/assets/banner.jpg', accent: '#1f8a7a',
    desc: 'The newer, grander Avenue experience near Reliance Mall, home to ESAK: contemporary interiors, private dining and late live evenings.',
    address: 'Uncover Avenue, near Reliance Mall, Sector 13, Dwarka, New Delhi 110078',
    hours: 'Daily 12 noon – 12:30 am (Avenue)', cost: '₹1,200–₹2,100 for two',
    best: 'Celebrations, private dining, late evenings', phone: '+91 96540 40440',
    call: 'tel:+919654040440',
    directions: 'https://www.google.com/maps/search/?api=1&query=Uncover+Avenue+Sector+13+Dwarka',
    ratings: ['Avenue Google 4.2★ · 313', 'ESAK Zomato 4.3★ · 3,344', 'ESAK Swiggy 4.8★ · 1,688'],
  },
];
