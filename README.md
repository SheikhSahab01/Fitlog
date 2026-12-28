# FitLog V1.4

A minimal, responsive personal gym diary built with React, TypeScript and Vite.

## Features
- Rolling 30-day date-wise workout timeline.
- Present, Missed and Holiday day statuses with supportive messages.
- Body-part based exercise selection and 3–5 editable sets per exercise.
- Compact exercise tables with per-entry kg/lb units.
- Progress overview with exercise and set totals by muscle group.
- Profile page with display name, fitness goal, preferred weight unit, dark appearance and reduced-motion preferences.
- Local browser storage for workouts and profile preferences.
- Export workout and profile data as a JSON backup.
- Lightweight app-opening and page transition animations.
- Responsive desktop and mobile navigation; installable PWA setup.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Firebase authentication

1. Create a Firebase project and enable **Authentication → Sign-in method → Email/Password** and **Google**.
2. In the Email/Password provider settings, enable **Email link (passwordless sign-in)**.
3. Copy the web app configuration from Firebase project settings.
4. Copy `.env.example` to `.env.local` and fill in the `VITE_FIREBASE_*` values. Keep `VITE_FIREBASE_AUTH_DOMAIN` for local development and set `VITE_FIREBASE_AUTH_DOMAIN_PROD` in your production hosting environment.
5. Create a Cloud Firestore database in the Firebase Console.
6. Deploy `firestore.rules` with Firebase CLI (`npx firebase-tools deploy --only firestore:rules`) or paste its contents into Firestore Rules in the console.
7. Add your production domain to Firebase Authentication's authorized domains and configure the Google OAuth consent screen.
8. Run `npm run build`.

The create-account flow sends a Firebase email verification link. After opening it, the user sets and confirms a password. Users can also sign in or create an account with Google; popup-blocked browsers automatically fall back to redirect sign-in.

The app renders no FitLog data until Firebase confirms a signed-in user. Authentication is required for both direct access and persisted sessions.

## Data and privacy
Firebase Authentication manages sign-in accounts. Workout entries and profile preferences are stored in Cloud Firestore in a document scoped to the signed-in user. Use **Profile → Export backup** to download a JSON copy before deleting account data.


### Exercise library (V1.3)
Includes a exercise catalogue with 200+ movements across chest, back, shoulders, arms, forearms, quads, hamstrings, glutes, calves, core, full body, cardio, bodyweight and mobility. Choose a body-part category, then select an exercise from its list. Exercise search has been removed for a simpler logging flow.


## Release hardening notes
- Exercise selection no longer includes a search field; the selected muscle group controls the exercise list.
- Cloud Firestore rules in `firestore.rules` restrict each user to their own `users/{uid}` document.
- Before public production deployment, configure HTTPS, hosting headers, monitoring/error reporting, backup and restore testing, and a privacy policy appropriate to the deployment.
- Validate the production build with `npm ci` (when a lockfile is present) or `npm install`, then `npm run build`. Test on current Safari/iOS, Chrome/Android, and desktop browsers before release.
