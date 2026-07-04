# AQAW Production Deployment Guide

## Overview
AQAW is fully production-ready. The codebase is unified across Web and Android platforms using a custom Apple HIG-inspired Design Token system. 

## Web (Next.js)

### Prerequisites
Ensure your hosting provider (e.g. Vercel) has the following Environment Variables injected into the build pipeline:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Deployment Steps (Vercel)
1. Connect your repository to Vercel.
2. Select the `/web` directory as the Root Directory.
3. Use the default Next.js Build Settings (`npm run build`).
4. Add the Environment Variables.
5. Deploy.

## Backend (Supabase)

### Migrations
All Supabase migrations, including the latest `20260704000000_add_onboarding_flag.sql`, must be applied to your production Supabase project instance.
1. Link your project: `supabase link --project-ref your_project_ref`
2. Push migrations: `supabase db push`

## Android (Jetpack Compose)

### Release Build
1. Open the `/android` directory in Android Studio.
2. Set up your Keystore configuration in `app/build.gradle`.
3. Generate a signed APK or App Bundle via `Build > Generate Signed Bundle / APK`.
4. The app supports dynamic Dark Mode and Haptic Feedback out of the box, conforming strictly to the `AQATokens.kt` architecture.

## Post-Deployment Checklist
- [ ] Verify onboarding flow triggers for new users.
- [ ] Verify cross-platform styling consistency.
- [ ] Verify Supabase RLS policies are active.
- [ ] Test the `Cmd+K` global search and `Cmd+Enter` reply shortcuts.
