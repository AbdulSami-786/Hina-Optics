import { SHAPES } from '../../lib/catalog';

const frameMenu = (base, label) => ({
  columns: [
    { title: 'Shop by gender', links: [['Men', `${base}?gender=Men`], ['Women', `${base}?gender=Women`], ['Unisex', `${base}?gender=Unisex`], [`All ${label}`, base]] },
    { title: 'Shop by shape', links: SHAPES.map((s) => [s, `${base}?shape=${encodeURIComponent(s)}`]) },
    { title: 'Shop by material', links: [['Acetate', `${base}?material=Acetate`], ['Metal', `${base}?material=Metal`], ['Newest', `${base}?sort=new`], ['Price: low to high', `${base}?sort=low`]] },
  ],
});

export const NAV = [
  { label: 'Glasses', to: '/glasses', menu: { ...frameMenu('/glasses', 'glasses'), feature: { id: 'charlotte', title: 'Bold acetate frames', to: '/glasses?material=Acetate' } } },
  { label: 'Sunglasses', to: '/sunglasses', menu: { ...frameMenu('/sunglasses', 'sunglasses'), feature: { id: 'andrew', title: 'Tints & colours', to: '/sunglasses' } } },
  {
    label: 'Contact lenses', to: '/contact-lenses',
    menu: {
      columns: [
        { title: 'Shop by type', links: [['Daily lenses', '/contact-lenses?kind=Daily'], ['Monthly lenses', '/contact-lenses?kind=Monthly'], ['For astigmatism', '/contact-lenses?kind=Astigmatism'], ['Multifocal', '/contact-lenses?kind=Multifocal']] },
        { title: 'Lens care', links: [['Solutions & cases', '/contact-lenses?kind=Care'], ['All contact lenses', '/contact-lenses']] },
        { title: 'Need help?', links: [['Upload your prescription', '/prescription'], ['Book a lens fitting', '/eye-test'], ['Ask on WhatsApp', '/contact']] },
      ],
    },
  },
  {
    label: 'Eye tests', to: '/eye-test',
    menu: {
      columns: [
        { title: 'Eye care', links: [['Book an eye test', '/eye-test'], ['Contact lens fitting', '/eye-test'], ['Children’s eye test', '/eye-test']] },
        { title: 'Prescription', links: [['Upload your prescription', '/prescription'], ['How to read a prescription', '/help'], ['Find a store', '/stores']] },
      ],
    },
  },
  { label: 'Offers', to: '/offers' },
  { label: 'Upload prescription', to: '/prescription', hideXl: true },
  { label: 'Stores', to: '/stores' },
];
