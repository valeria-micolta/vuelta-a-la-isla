# Vuelta a la Isla 🏃

Race trip companion app for the 32K Vuelta a la Isla in San Andrés, April 26 2025.

## Setup

### 1. Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com) → Create project
2. Enable **Authentication** → Email/Password provider
3. Enable **Firestore Database** → Start in production mode
4. Copy your web app config

### 2. Configure environment

Edit `.env` with your Firebase credentials:
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Install & run

```bash
npm install
npm run dev
```

Open http://localhost:5173

### 4. Deploy Firestore security rules

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # select your project, use firestore.rules
firebase deploy --only firestore:rules
```

### 5. Seed test data (optional)

Populates Firestore with 4 test users (Vally, Joha, Pame, Sofi) plus workouts,
expenses, itinerary entries, and packing items.

```bash
npm install --save-dev firebase-admin
# Download serviceAccountKey.json from Firebase Console → Project Settings → Service Accounts
# Place it as serviceAccountKey.json in the project root
npm run seed
```

> Seed creates Firestore documents only — not Firebase Auth accounts. Sign up
> with your own email/password and set your display name + avatar color on first login.

## Stack

- React 19 + Vite 8
- Tailwind CSS 3
- Firebase Auth + Firestore
- React Router v6
- Leaflet.js + react-leaflet 5
- date-fns 4
