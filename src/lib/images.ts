// Centralized, easy-to-replace image URLs. All Unsplash-hosted, stable URLs.
export const IMAGES = {
  heroPrimary:
    'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1600&q=80',
  heroSecondary:
    'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=1200&q=80',
  heroTertiary:
    'https://images.unsplash.com/photo-1611003228941-98852ba62227?auto=format&fit=crop&w=1200&q=80',
  about:
    'https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?auto=format&fit=crop&w=1400&q=80',
  aboutDetail:
    'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=900&q=80',
  studio:
    'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?auto=format&fit=crop&w=1400&q=80',
  tools:
    'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=1200&q=80',
  bookingAccent:
    'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=1000&q=80',
  footer:
    'https://images.unsplash.com/photo-1444212477490-ca407925329e?auto=format&fit=crop&w=1600&q=80'
} as const

// Image hints by service name keyword (lowercase match). Used to decorate
// services that come from Supabase with a relevant on-brand visual.
export const SERVICE_IMAGE_HINTS: Array<{ match: RegExp; url: string }> = [
  {
    match: /full|premium|signature|complete/i,
    url: 'https://images.unsplash.com/photo-1719464454959-9cf304ef4774?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /bath|brush|wash|shampoo/i,
    url: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /nail|paw|pedicure/i,
    url: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /pupp|kitten|young/i,
    url: 'https://images.unsplash.com/photo-1546238232-20216dec9f72?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /shed|deshed|coat|undercoat/i,
    url: 'https://images.unsplash.com/photo-1612536057832-2ff7ead58194?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /breed|style|styling|trim|cut|haircut/i,
    url: 'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /cat|feline/i,
    url: 'https://images.unsplash.com/photo-1574144611937-0df059b5ef3e?auto=format&fit=crop&w=900&q=80'
  },
  {
    match: /spa|wellness|relax/i,
    url: 'https://images.unsplash.com/photo-1601758003122-53c40e686a19?auto=format&fit=crop&w=900&q=80'
  }
]

const FALLBACK_SERVICE_IMAGES = [
  'https://images.unsplash.com/photo-1601758003122-53c40e686a19?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1546238232-20216dec9f72?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=900&q=80'
]

export function imageForService(name: string, index = 0): string {
  const hit = SERVICE_IMAGE_HINTS.find((h) => h.match.test(name))
  if (hit) return hit.url
  return FALLBACK_SERVICE_IMAGES[index % FALLBACK_SERVICE_IMAGES.length]
}
