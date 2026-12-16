export const site = {
  name: 'Geovane Cazal',
  tagline: 'Notes on code, products, finance and crypto, and what I learn along the way.',
  description: 'Software engineer building projects in stealth. I love learning about finance and crypto, and I write about code, products and what I learn along the way.',
  github: 'https://github.com/geovane-gc',
  linkedin: 'https://www.linkedin.com/in/geovane-gallotti-cazal/',
  x: 'https://x.com/GeovaneCazal',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
