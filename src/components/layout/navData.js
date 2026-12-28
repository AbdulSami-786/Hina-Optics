import { GENDERS, MATERIALS, SHAPES, byType, filterProducts } from '../../lib/catalog';

const frameMenu = (base, label) => ({
  columns: [
    { title: 'Shop by gender', links: [...GENDERS.filter((g) => filterProducts(byType(label), { gender: [g] }).length).map((g) => [g, `${base}?gender=${g}`]), [`All ${label}`, base]] },
    { title: 'Shop by shape', links: SHAPES.map((s) => [s, `${base}?shape=${encodeURIComponent(s)}`]) },
    { title: 'Shop by material', links: [...MATERIALS.map((m) => [m, `${base}?material=${m}`]), ['Newest', `${base}?sort=new`], ['Price: low to high', `${base}?sort=low`]] },
  ],
});

export const NAV = [
  { label: 'Glasses', to: '/glasses', menu: { ...frameMenu('/glasses', 'glasses'), feature: { id: 'ho-009', title: 'New arrivals', to: '/glasses?sort=new' } } },
  { label: 'Sunglasses', to: '/sunglasses', menu: { ...frameMenu('/sunglasses', 'sunglasses'), feature: { id: 'ho-004', title: 'Tints & colours', to: '/sunglasses' } } },
  {
    label: 'Eye tests', to: '/eye-test',
    menu: {
      columns: [
        { title: 'Eye care', links: [['Book an eye test', '/eye-test'], ['Children’s eye test', '/eye-test']] },
        { title: 'Prescription', links: [['Upload your prescription', '/prescription'], ['How to read a prescription', '/help'], ['Find a store', '/stores']] },
      ],
    },
  },
  { label: 'Offers', to: '/offers' },
  { label: 'Upload prescription', to: '/prescription', hideXl: true },
  { label: 'Stores', to: '/stores' },
];
