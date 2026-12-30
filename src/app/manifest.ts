import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PantryAI — Smart Kitchen Assistant',
    short_name: 'PantryAI',
    description:
      'Cook with what you have, manage kitchen inventory, plan meals on budget, and reduce food waste.',
    start_url: '/ar',
    display: 'standalone',
    background_color: '#faf6f0',
    theme_color: '#3e5c45',
    lang: 'ar',
    dir: 'rtl',
  };
}
