# wrkout

> Minimal, distraction-free workout logger for Push, Pull, Legs (PPL) & Flex splits. Log sets in seconds, track volume, and monitor progressive overload.

[![Live](https://img.shields.io/badge/Live-wrkout--tracker.vercel.app-blue?style=flat-square)](https://wrkout-tracker.vercel.app/)

<p align="center">
  <img src="public/readme_home_page.png" alt="wrkout Dashboard" width="400" />
</p>

## Features

- **Inline logging:** Adjust weight, reps, and sets with steppers and save in one tap.
- **Progressive overload:** Automatic volume calculation (including bodyweight sets) and session-to-session trend indicators.
- **PPL & Flex routines:** Organize Push, Pull, Legs, and Flex days with built-in suggestions or custom exercises.
- **Interactive demo:** Try logging sets and checking progress trends without creating an account.
- **Simple auth & recovery:** Username sign-in with optional email recovery.
- **Haptic feedback:** Subtle mobile vibration feedback on set logging and stepper adjustments.

## Tech Stack

- **Frontend:** Next.js 15, React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand
- **Backend:** Supabase (PostgreSQL, Auth)
- **Testing & Hosting:** Vitest, Vercel

## Getting Started

1. **Clone & install**
   ```bash
   git clone https://github.com/shreyansr01/wrkout.git
   cd wrkout
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (plus optional `RESEND_API_KEY` and `PASSWORD_RESET_FROM_EMAIL` for password recovery).

3. **Run & test**
   ```bash
   npm run dev   # http://localhost:3000
   npm test      # Vitest suite
   ```

## Author

**Shreyan Sardar**: [Portfolio](https://shreyansr.vercel.app/) / [GitHub](https://github.com/shreyansr01) / [LinkedIn](https://www.linkedin.com/in/shreyansardar/)
