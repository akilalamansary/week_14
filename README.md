# StudyFlow — Smart Study Planner & Course Tracker

A modern React Single Page Application (SPA) built with **Vite**, **TypeScript**, **Tailwind CSS v4**, **React Router**, and **Firebase Authentication** for the **Week 14 Class 1–2 Challenge**.

---

## Week 14 Challenge Requirements Checklist

- **React + Vite**: Scaffolded with TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), and `@/*` path aliases in [vite.config.ts](./vite.config.ts).
- **Controlled Inputs**: Every form field across Registration, Login, Forgot Password, Task Creation/Editing, Search/Filters, and Profile Settings is strictly React-controlled (`value` / `checked` + `onChange`).
- **Form Validation** ([src/utils/validation.ts](./src/utils/validation.ts)):
  - Touched-state + submit validation with accessible `role="alert"` and `aria-invalid` attributes.
  - Registration: Full name bounds, email regex, password complexity (`8+` chars, upper/lowercase, number) with a live **Password Strength Meter**, confirm password match, and terms consent.
  - Study Task Modal: Title length (`3–80`), course code regex (`WEB 401`, `CSE305`), non-past due date on creation, numeric hours bounds (`0.5–24`), and notes character counter (`300`).
  - Profile Form: Display name bounds and `http://` / `https://` URL validation.
- **Firebase Authentication** ([src/firebase/firebase.config.ts](./src/firebase/firebase.config.ts) & [src/context/AuthContext.tsx](./src/context/AuthContext.tsx)):
  - Email/Password Sign-Up (`createUserWithEmailAndPassword` + `updateProfile`).
  - Email/Password Sign-In (`signInWithEmailAndPassword`).
  - Google Sign-In (`GoogleAuthProvider` + `signInWithPopup`).
  - Password Reset (`sendPasswordResetEmail`).
  - Session persistence via `onAuthStateChanged` with cleanup (`unsubscribe`) and friendly Firebase error mapping (`mapFirebaseAuthError`).
  - Protected Routes via [src/components/PrivateRoute.tsx](./src/components/PrivateRoute.tsx) with loading state handling and redirect-back support.

---

## Firebase Setup (5 Minutes)

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. In **Authentication -> Sign-in method**, enable:
   - **Email/Password**
   - **Google**
3. In **Project Settings -> Your apps**, register a **Web App** (`</>`).
4. Copy the config values into `.env.local` (already created from `.env.example`, and gitignored via `*.local`):

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. Restart the dev server:

```bash
npm install
npm run dev
```

> **Note:** Until `.env.local` keys are filled in, a banner appears at the top and **Classroom Demo Mode** is available on `/` and `/login` so you can preview the protected dashboard immediately.

---

## Presentation Talking Points

If selected to present in class, highlight these points:

1. **AuthContext + `onAuthStateChanged`**: Centralized auth state in `AuthContext` avoids prop drilling and ensures refreshing `/dashboard` waits for Firebase's session check (`loading` spinner in `PrivateRoute`) before redirecting.
2. **Controlled Components**: Inputs never switch from `undefined` to string, preventing React's uncontrolled-to-controlled warning, and `touched` state prevents showing premature red errors before a user interacts with a field.
3. **Security Hygiene**: Firebase keys live in `.env.local` (ignored by `.gitignore`), while `.env.example` documents the required variables cleanly for GitHub.
4. **SPA Routing Ready**: Includes `vercel.json` and `public/_redirects` so refreshing `/dashboard` or `/profile` in production never returns 404.

---

## Push to GitHub

```bash
cd studyflow-week14
git remote add origin https://github.com/<your-username>/studyflow-week14.git
git push -u origin main
```
