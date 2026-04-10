# Firebase & Expo setup (CGV Movies)

Step-by-step guide to run the **Movie Ticket Booking** app with **Expo SDK 54**, **Firebase**, **Google Sign-In**, **Expo Notifications**, and **Cloud Storage**.

---

## Step 1: Create a Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** → enter a name → create the project (Google Analytics optional).

---

## Step 2: Enable Firebase services

### Authentication

1. **Build** → **Authentication** → **Get started**.
2. **Sign-in method**:
   - Enable **Email/Password**.
   - Enable **Google** → choose a support email → save.

### Firestore

1. **Build** → **Firestore Database** → **Create database**.
2. Start in **test mode** for local development (see **Security** below before production).

### Storage

1. **Build** → **Storage** → **Get started** → default rules for dev (tighten for production).

### Cloud Messaging (FCM)

1. **Project settings** (gear) → **Cloud Messaging**.
2. For native FCM with **Expo push**, follow [Expo push notifications setup](https://docs.expo.dev/push-notifications/push-notifications-setup/) (FCM credentials / EAS).

This app uses **Expo Notifications** and stores the **Expo push token** on the user document in Firestore. Server-side FCM is optional; **local reminders** are scheduled with `expo-notifications` after a booking.

---

## Step 3: Create Firestore collections & sample data

Create these top-level collections: `users`, `movies`, `theaters`, `showtimes`, `tickets`, and (optional) `analytics_events`.

### `users` (written by the app)

Documents use the Firebase Auth **uid** as document ID. Fields:

| Field       | Type      |
|------------|-----------|
| id         | string    |
| name       | string    |
| email      | string    |
| avatarUrl  | string    |
| createdAt  | timestamp |
| pushToken  | string (optional) |

### `movies`

Example document ID: auto or custom.

```json
{
  "title": "Sample Film",
  "description": "A great movie for testing the app.",
  "posterUrl": "https://picsum.photos/seed/movie1/400/600",
  "duration": 120,
  "rating": 8.4
}
```

### `theaters`

```json
{
  "name": "Downtown Cinema",
  "location": "123 Main St"
}
```

### `showtimes`

Link to a `movies` doc and a `theaters` doc. Use **Firestore Timestamp** for `startTime`.

```json
{
  "movieId": "<MOVIE_DOC_ID>",
  "theaterId": "<THEATER_DOC_ID>",
  "startTime": "<Timestamp — e.g. tomorrow 7:00 PM>",
  "availableSeats": 60,
  "occupiedSeats": [],
  "pricePerSeat": 12
}
```

**Important:** The booking flow uses a **grid of 60 seats** (rows A–F, columns 1–10). Seed `availableSeats` ≤ 60 and keep `occupiedSeats` as an **array of seat ids** (e.g. `["A1","B3"]`). The app updates both fields in a **transaction**.

### `tickets` (written by the app)

```json
{
  "userId": "<AUTH_UID>",
  "showtimeId": "<SHOWTIME_DOC_ID>",
  "seats": ["A1", "A2"],
  "totalPrice": 24,
  "createdAt": "<server timestamp>"
}
```

### Composite indexes

Firestore will prompt a link in the debug console when an index is missing. Create:

1. **Collection:** `showtimes` — fields: `movieId` Ascending, `startTime` Ascending.
2. **Collection:** `tickets` — fields: `userId` Ascending, `createdAt` Descending.

---

## Step 4: Get Firebase web config

1. **Project settings** → **Your apps** → **Web** (`</>`) → register app.
2. Copy:

- `apiKey`
- `authDomain`
- `projectId`
- `storageBucket`
- `messagingSenderId`
- `appId`

---

## Step 5: Add config to the app

### Option A — `.env` (recommended)

Create `.env` in the project root (Expo loads `EXPO_PUBLIC_*` at build time):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

Restart the dev server after changes.

### Demo UI (mock — phim → suất → ghế → vé)

- **Development (`npx expo start`):** mock **bật mặc định** (phim mẫu, suất, vé, đặt vé chỉ trong RAM).
- Trên màn **Đăng nhập**, bấm **「Chạy demo (không cần Firebase)」** để vào app không cần tài khoản thật.
- Tắt mock khi dev: thêm vào `.env`:

```env
EXPO_PUBLIC_USE_MOCK_DATA=false
```

Ép bật mock (cả khi build release): `EXPO_PUBLIC_USE_MOCK_DATA=true`. Sau đó `npx expo start -c`.

### Option B — edit `src/firebase/firebase.config.ts`

Replace the `YOUR_*` placeholders with the same values.

---

## Step 6: Expo Notifications (push token + reminders)

Already installed: `expo-notifications`, `expo-device`.

**Expo Go (SDK 53+):** Remote push / Expo push tokens are **not supported** in the Expo Go app. The project **skips** token registration when `appOwnership === 'expo'`, so you should not see token errors from this flow. For full push support, use a [**development build**](https://docs.expo.dev/develop/development-builds/introduction/) (`npx expo run:android` / EAS Build), not Expo Go.

1. **Physical device:** Push tokens are not returned on most simulators/emulators without extra setup.
2. **EAS / Expo push token:** For `getExpoPushTokenAsync`, configure an **EAS project** and set:

```env
EXPO_PUBLIC_EAS_PROJECT_ID=<your EAS project UUID>
```

Or run `eas init` and use the `extra.eas.projectId` from `app.json` as described in [Expo docs](https://docs.expo.dev/push-notifications/push-notifications-setup/).

3. The app requests permission on login and saves the token to `users/{uid}.pushToken`.

4. **Reminder before showtime:** after a successful booking, the app schedules a **local** notification 1 hour before the show using `expo-notifications`.

---

## Step 7: Google Sign-In (Expo)

Dependencies: `expo-auth-session`, `expo-web-browser`, `expo-crypto`.

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials.
2. Create **OAuth 2.0 Client IDs**:
   - **Web application** (used as `webClientId` / Firebase often needs this for ID tokens).
   - **Android** (package: `com.cgvfirebase.movies` from `app.json`).
   - **iOS** (bundle id from `app.json`) if you ship iOS.

3. In Firebase **Authentication** → **Google**, use the **Web client** secret as required by Firebase.

4. Add to `.env`:

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxxx.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=...
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...
```

On **Android**, `expo-auth-session` requires an **`androidClientId`**. This app **falls back to `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`** if the Android-specific ID is omitted (handy for dev). For production, create a dedicated **Android** OAuth client (package name `com.cgvfirebase.movies` + your debug/release SHA-1) and set `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`.

5. **Authorized redirect URIs** for the Web client should include Expo’s redirect URL pattern used by `expo-auth-session` (see [Google authentication guide](https://docs.expo.dev/guides/google-authentication/)).

---

## Step 8: Storage rules (avatars / posters)

Example **development** rules (tighten for production):

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /posters/{movieId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## Step 9: Firestore rules (sketch)

Adjust to your product requirements:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /movies/{id} {
      allow read: if request.auth != null;
      allow write: if false;
    }
    match /theaters/{id} {
      allow read: if request.auth != null;
      allow write: if false;
    }
    match /showtimes/{id} {
      allow read: if request.auth != null;
      // Booking updates seats in a transaction — tighten fields in production (e.g. Cloud Function).
      allow update: if request.auth != null;
      allow create, delete: if false;
    }
    match /tickets/{id} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if false;
    }
    match /analytics_events/{id} {
      allow create: if request.auth != null;
      allow read, update, delete: if false;
    }
  }
}
```

**Note:** `showtimes` updates happen in the **client transaction** in this sample. For production, prefer **Cloud Functions** to validate seat maps and prices, or relax rules carefully.

---

## Step 10: Run the app

```bash
cd f:\cgv_firebase
npm install
npx expo start
```

Then press **a** for Android or scan the QR code in Expo Go.

---

## Troubleshooting

| Issue | What to check |
|--------|----------------|
| `FirebaseError: Missing permissions` | Firestore/Storage rules and authenticated user. |
| Google sign-in fails | Client IDs, redirect URIs, and enabled Google provider in Firebase. |
| No push token | Physical device, notification permission, `EXPO_PUBLIC_EAS_PROJECT_ID` / EAS setup. |
| Showtimes query fails | Composite index `movieId` + `startTime`. |
| Tickets list empty / error | Composite index `userId` + `createdAt`. |
| Auth lost on restart | App uses `getReactNativePersistence(AsyncStorage)` in `firebase.config.ts`. |

---

## Analytics

Screen views and booking events are written to the **`analytics_events`** collection (works in Expo Go without native Google Analytics). Inspect or export from the Firebase console.
