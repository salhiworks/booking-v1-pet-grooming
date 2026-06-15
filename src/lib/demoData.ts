import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service
} from './types'

export const DEMO_SETTINGS: BusinessSettings = {
  id: 'demo-settings',
  business_name: 'Pawsome',
  business_email: 'hello@pawsome.studio',
  business_phone: '(555) 247-2294',
  business_address: '128 Cedar Lane, Brooklyn, NY',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  created_at: new Date().toISOString()
}

export const DEMO_SERVICES: Service[] = [
  {
    id: 'demo-svc-1',
    name: 'Full Grooming Session',
    description:
      'A complete grooming session — warm bath, blow dry, brush-out, nail trim, ear cleaning, and a tailored finish for your pet’s breed.',
    duration_minutes: 90,
    price: 95,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-svc-2',
    name: 'Bath & Brush',
    description:
      'A refreshing wash with pet-safe shampoo, conditioning rinse, and a thorough brush-out to keep coats clean and tangle-free.',
    duration_minutes: 60,
    price: 55,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-svc-3',
    name: 'Nail Trim',
    description:
      'A quick, calm nail trim and gentle paw care — including paw pad checks and a soft pad balm finish.',
    duration_minutes: 20,
    price: 22,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-svc-4',
    name: 'Puppy Grooming',
    description:
      'A gentle introduction to grooming for younger pets — slow handling, lots of breaks, and a light bath to build positive habits.',
    duration_minutes: 60,
    price: 45,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-svc-5',
    name: 'De-shedding Treatment',
    description:
      'A coat-specific treatment that releases loose undercoat, soothes the skin, and leaves your home noticeably cleaner.',
    duration_minutes: 75,
    price: 75,
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-svc-6',
    name: 'Breed-Specific Styling',
    description:
      'Hand-scissor styling tailored to your pet’s breed standard or your preferred look — finished with a light cologne mist.',
    duration_minutes: 120,
    price: 125,
    is_active: true,
    created_at: new Date().toISOString()
  }
]

export const DEMO_BUSINESS_HOURS: BusinessHour[] = [
  { id: 'd-0', weekday: 0, is_open: false, start_time: '10:00:00', end_time: '16:00:00' }, // Sun
  { id: 'd-1', weekday: 1, is_open: false, start_time: '09:00:00', end_time: '18:00:00' }, // Mon
  { id: 'd-2', weekday: 2, is_open: true, start_time: '09:00:00', end_time: '18:00:00' }, // Tue
  { id: 'd-3', weekday: 3, is_open: true, start_time: '09:00:00', end_time: '18:00:00' }, // Wed
  { id: 'd-4', weekday: 4, is_open: true, start_time: '09:00:00', end_time: '19:00:00' }, // Thu
  { id: 'd-5', weekday: 5, is_open: true, start_time: '09:00:00', end_time: '19:00:00' }, // Fri
  { id: 'd-6', weekday: 6, is_open: true, start_time: '10:00:00', end_time: '17:00:00' }  // Sat
]

export const DEMO_BLOCKED_DATES: BlockedDate[] = []
