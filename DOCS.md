# AQA — Production Documentation

## 1. Android Build Instructions
1. Open the `/android` folder in Android Studio.
2. Sync Project with Gradle Files.
3. Add your `google-services.json` to `/android/app/`.
4. Update `BASE_URL` in `NetworkModule.kt` with your Supabase URL.
5. Run `./gradlew assembleRelease` to generate the production APK.

## 2. Production Deployment Guide
### Web (Vercel)
1. Push the repository to GitHub.
2. Connect the repository to Vercel.
3. Set the Root Directory to `web`.
4. Add environment variables from `.env.example`.
5. Deploy.

### Backend (Supabase)
1. Create a new Supabase project.
2. Apply migrations using the Supabase CLI: `supabase db push`.
3. Set the `GEMINI_API_KEY` secret in Supabase Edge Functions.
4. Deploy Edge Functions: `supabase functions deploy moderate-question`.

## 3. Scaling Guide
- **Database**: Use Supabase Read Replicas for high-traffic public ask pages.
- **Edge Functions**: Gemini moderation is stateless and scales automatically.
- **Realtime**: Supabase Realtime handles thousands of concurrent connections; consider upgrading to a dedicated plan for higher limits.
- **Storage**: Use a CDN for avatar delivery.

## 4. Security Audit Checklist
- [ ] RLS policies verified for all tables.
- [ ] `service_role` key never exposed to client-side.
- [ ] Gemini moderation active for all anonymous submissions.
- [ ] Rate limiting enabled for public `/ask` endpoints.
- [ ] Database backups scheduled.
- [ ] Dependency scanning enabled in CI.
