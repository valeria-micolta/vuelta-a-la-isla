/**
 * Seed script for Vuelta a la Isla
 * Usage: node scripts/seed.js
 *
 * Prerequisites:
 * 1. Install firebase-admin: npm install --save-dev firebase-admin
 * 2. Download your Firebase service account key from Firebase Console
 *    → Project Settings → Service Accounts → Generate new private key
 * 3. Set the GOOGLE_APPLICATION_CREDENTIALS env var:
 *    export GOOGLE_APPLICATION_CREDENTIALS="path/to/serviceAccountKey.json"
 *
 * OR set FIREBASE_PROJECT_ID and use Application Default Credentials.
 */

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

let app
try {
  const sa = JSON.parse(readFileSync(join(__dirname, '../serviceAccountKey.json'), 'utf8'))
  app = initializeApp({ credential: cert(sa) })
} catch {
  // Fall back to application default credentials
  app = initializeApp()
}

const db = getFirestore(app)

// ---- Seed data ----

const USERS = [
  { uid: 'seed-vally', name: 'Vally', avatarColor: '#E8C0D0', email: 'vally@vuelta.com' },
  { uid: 'seed-joha',  name: 'Joha',  avatarColor: '#B8C8E0', email: 'joha@vuelta.com'  },
  { uid: 'seed-pame',  name: 'Pame',  avatarColor: '#C8D8B0', email: 'pame@vuelta.com'  },
  { uid: 'seed-sofi',  name: 'Sofi',  avatarColor: '#EDD96A', email: 'sofi@vuelta.com'  },
]

const today = new Date()
const fmt = (d) => d.toISOString().slice(0, 10)
const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d) }

const WORKOUTS = [
  // Vally
  { userId: 'seed-vally', date: daysAgo(6), type: 'Long run',      plannedKm: 15, actualKm: 15.2, durationMin: 95,  effort: 4, notes: 'Bien! Muy caluroso.' },
  { userId: 'seed-vally', date: daysAgo(5), type: 'Barre pilates', plannedDuration: 60, durationMin: 60, effort: 2, notes: null },
  { userId: 'seed-vally', date: daysAgo(4), type: 'Short run',     plannedKm: 8,  actualKm: 8.1,  durationMin: 50,  effort: 3, notes: null },
  { userId: 'seed-vally', date: daysAgo(3), type: 'Descanso',      effort: 1, notes: null },
  { userId: 'seed-vally', date: daysAgo(2), type: 'Fuerza',        plannedDuration: 45, durationMin: 50, effort: 3, notes: 'Core y piernas' },
  { userId: 'seed-vally', date: daysAgo(1), type: 'Intervalos',    plannedKm: 6,  actualKm: 6,    durationMin: 45,  effort: 5, notes: '8x400m' },
  { userId: 'seed-vally', date: fmt(today), type: 'Long run',      plannedKm: 12, effort: 4, notes: null },
  // Joha
  { userId: 'seed-joha',  date: daysAgo(6), type: 'Short run',     plannedKm: 10, actualKm: 10.5, durationMin: 65, effort: 3, notes: null },
  { userId: 'seed-joha',  date: daysAgo(5), type: 'Barre pilates', plannedDuration: 60, durationMin: 60, effort: 2, notes: null },
  { userId: 'seed-joha',  date: daysAgo(4), type: 'Fuerza',        plannedDuration: 45, durationMin: 45, effort: 3, notes: null },
  { userId: 'seed-joha',  date: fmt(today), type: 'Barre pilates', plannedDuration: 60, effort: 2, notes: null },
  // Pame
  { userId: 'seed-pame',  date: daysAgo(5), type: 'Long run',      plannedKm: 12, actualKm: 12, durationMin: 78, effort: 4, notes: null },
  { userId: 'seed-pame',  date: daysAgo(3), type: 'Funcional',     plannedDuration: 45, durationMin: 45, effort: 3, notes: null },
  { userId: 'seed-pame',  date: fmt(today), type: 'Fuerza',        plannedDuration: 45, effort: 3, notes: null },
  // Sofi
  { userId: 'seed-sofi',  date: daysAgo(6), type: 'Short run',     plannedKm: 8, actualKm: 7.5, durationMin: 48, effort: 3, notes: 'Piernas pesadas' },
  { userId: 'seed-sofi',  date: daysAgo(4), type: 'Barre pilates', plannedDuration: 60, durationMin: 60, effort: 2, notes: null },
  { userId: 'seed-sofi',  date: fmt(today), type: 'Descanso',      effort: 1, notes: null },
]

const EXPENSES = [
  {
    paidByUserId: 'seed-vally',
    name: 'Hotel Decameron',
    amountCop: 2800000,
    category: 'Alojamiento',
    date: '2025-04-24',
    splitBetween: ['seed-vally', 'seed-joha', 'seed-pame', 'seed-sofi'],
  },
  {
    paidByUserId: 'seed-joha',
    name: 'Vuelos Bogotá → San Andrés',
    amountCop: 1600000,
    category: 'Transporte',
    date: '2025-04-24',
    splitBetween: ['seed-vally', 'seed-joha', 'seed-pame', 'seed-sofi'],
  },
  {
    paidByUserId: 'seed-pame',
    name: 'Inscripción carrera x4',
    amountCop: 600000,
    category: 'Carrera',
    date: '2025-03-15',
    splitBetween: ['seed-vally', 'seed-joha', 'seed-pame', 'seed-sofi'],
  },
  {
    paidByUserId: 'seed-sofi',
    name: 'Cena Restaurante El Fisherman',
    amountCop: 320000,
    category: 'Alimentación',
    date: '2025-04-24',
    splitBetween: ['seed-vally', 'seed-joha', 'seed-pame', 'seed-sofi'],
  },
  {
    paidByUserId: 'seed-vally',
    name: 'Taxi aeropuerto',
    amountCop: 80000,
    category: 'Transporte',
    date: '2025-04-24',
    splitBetween: ['seed-vally', 'seed-joha', 'seed-pame', 'seed-sofi'],
  },
]

const ITINERARY = [
  // Jueves 24
  { day: '2025-04-24', time: '06:00', title: 'Vuelo de salida', location: 'Aeropuerto El Dorado, Bogotá', notes: 'Llegar 2h antes', lat: null, lng: null, pinType: null },
  { day: '2025-04-24', time: '07:50', title: 'Llegada San Andrés', location: 'Aeropuerto Gustavo Rojas Pinilla', notes: null, lat: 12.5836, lng: -81.7113, pinType: 'airport' },
  { day: '2025-04-24', time: '09:30', title: 'Check-in Hotel', location: 'Decameron Isleño', notes: null, lat: 12.5440, lng: -81.7185, pinType: 'hotel' },
  { day: '2025-04-24', time: '12:00', title: 'Almuerzo en la playa', location: 'Playa Spratt Bight', notes: null, lat: null, lng: null, pinType: null },
  { day: '2025-04-24', time: '16:00', title: 'Snorkeling', location: 'Bahía Sardinas', notes: 'Reservar equipo antes', lat: null, lng: null, pinType: null },
  // Viernes 25
  { day: '2025-04-25', time: '07:00', title: 'Trote suave de activación', location: 'Hotel', notes: '20 min muy suave', lat: null, lng: null, pinType: null },
  { day: '2025-04-25', time: '10:00', title: 'Recojo de kit de carrera', location: 'Centro de convenciones', notes: 'Traer cédula y voucher', lat: 12.5350, lng: -81.7200, pinType: 'race' },
  { day: '2025-04-25', time: '13:00', title: 'Almuerzo ligero', location: 'Hotel', notes: 'Pasta o arroz', lat: null, lng: null, pinType: null },
  { day: '2025-04-25', time: '20:00', title: 'Cena pre-carrera', location: 'Restaurante La Regatta', notes: 'Cargarse de carbohidratos 🍝', lat: null, lng: null, pinType: null },
  { day: '2025-04-25', time: '22:00', title: 'Dormir temprano 💤', location: 'Hotel', notes: 'Alarma a las 5:00am', lat: null, lng: null, pinType: null },
  // Sábado 26
  { day: '2025-04-26', time: '05:00', title: 'Despertar y desayuno ligero', location: 'Hotel', notes: 'Tostadas + plátano + café', lat: null, lng: null, pinType: null },
  { day: '2025-04-26', time: '06:00', title: 'Salida al punto de inicio', location: 'Salida carrera', notes: null, lat: 12.5350, lng: -81.7200, pinType: 'race' },
  { day: '2025-04-26', time: '07:00', title: '🏁 ARRANCA LA CARRERA', location: 'Vuelta a la Isla', notes: '¡32K, vamos!', lat: 12.5350, lng: -81.7200, pinType: 'race' },
  { day: '2025-04-26', time: '14:00', title: 'Celebración post-carrera 🎉', location: 'Hotel', notes: '¡Merecidas cervezas!', lat: null, lng: null, pinType: null },
  // Domingo 27
  { day: '2025-04-27', time: '09:00', title: 'Desayuno de campeones', location: 'Hotel', notes: null, lat: null, lng: null, pinType: null },
  { day: '2025-04-27', time: '11:00', title: 'Check-out Hotel', location: 'Decameron Isleño', notes: null, lat: null, lng: null, pinType: null },
  { day: '2025-04-27', time: '14:00', title: 'Vuelo de regreso', location: 'Aeropuerto Gustavo Rojas Pinilla', notes: null, lat: 12.5836, lng: -81.7113, pinType: 'airport' },
]

const RACE_ESSENTIALS = [
  'Tenis de correr',
  'Número de carrera',
  'Geles energéticos',
  'Chaleco de hidratación',
  'Reloj GPS',
  'Bloqueador SPF50+',
  'Medias técnicas',
  'Crema anti-rozaduras',
]

const PERSONAL_ITEMS = {
  'seed-vally': ['Ropa de baño', 'Protector solar', 'Cargador celular', 'Audífonos', 'Passport/Cédula'],
  'seed-joha':  ['Ropa de baño', 'Cámara', 'Medicamentos', 'Cargador celular'],
  'seed-pame':  ['Vestido playero', 'Sandalias', 'Crema hidratante', 'Cargador celular'],
  'seed-sofi':  ['Ropa de baño', 'Libro', 'Audífonos', 'Cargador celular', 'Snacks'],
}

async function seed() {
  console.log('🌱 Starting seed…')
  const batch = db.batch()

  // Users
  for (const u of USERS) {
    batch.set(db.collection('users').doc(u.uid), {
      name: u.name,
      avatarColor: u.avatarColor,
      email: u.email,
      createdAt: Timestamp.now(),
    })
  }
  console.log(`  ✓ ${USERS.length} users`)

  // Workouts
  for (const w of WORKOUTS) {
    batch.set(db.collection('workouts').doc(), {
      ...w,
      loggedAt: Timestamp.now(),
    })
  }
  console.log(`  ✓ ${WORKOUTS.length} workouts`)

  // Expenses
  for (const e of EXPENSES) {
    batch.set(db.collection('expenses').doc(), {
      ...e,
      createdAt: Timestamp.now(),
    })
  }
  console.log(`  ✓ ${EXPENSES.length} expenses`)

  // Itinerary
  for (const entry of ITINERARY) {
    batch.set(db.collection('itinerary').doc(), entry)
  }
  console.log(`  ✓ ${ITINERARY.length} itinerary entries`)

  // Packing items — race essentials + personal
  for (const uid of USERS.map((u) => u.uid)) {
    for (const name of RACE_ESSENTIALS) {
      batch.set(db.collection('packingItems').doc(), {
        userId: uid,
        name,
        isChecked: Math.random() > 0.5,
        isShared: true,
        category: 'carrera',
        createdAt: Timestamp.now(),
      })
    }
    const personal = PERSONAL_ITEMS[uid] || []
    for (const name of personal) {
      batch.set(db.collection('packingItems').doc(), {
        userId: uid,
        name,
        isChecked: Math.random() > 0.6,
        isShared: false,
        category: 'personal',
        createdAt: Timestamp.now(),
      })
    }
  }
  console.log(`  ✓ packing items`)

  await batch.commit()
  console.log('✅ Seed complete!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
