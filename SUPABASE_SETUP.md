# Supabase integration

This version uses the existing `content_organiser_library` table and `save_content_organiser_library` RPC. Run `content_organiser_supabase_setup.sql` in the Supabase SQL Editor if you have not already run it.

## Environment variables

Set these in local `.env.local` and in Netlify Site configuration → Environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Do not add a service-role key or database password to the browser environment.

## Install and run

```bash
npm install
npm run dev
```

The project uses `@supabase/supabase-js`. The package lockfile is intentionally omitted in this handoff so `npm install` can generate a fresh lockfile containing the new dependency. Commit the generated `package-lock.json` after installation.

## First sign-in and migration

1. Create your personal account using the app's Create account screen.
2. Confirm the email if Supabase email confirmation is enabled.
3. Sign in on the browser that contains your existing Content Organiser data.
4. If no cloud row exists, the app migrates `youtube-content-library-v2` and `youtube-content-import-log-v1` from that browser. It does not delete the local copies.
5. Wait for the sync indicator to show `All changes saved` or `Migrated ... item(s)`.
6. Then sign in on your other devices.

If you sign in on a device with no local library before migrating from the original browser, the app asks before creating a new cloud library. Do not create one until the original browser has migrated, or you will need to resolve the two sources manually.

## Conflict handling

Cloud writes use a revision-checked RPC. If another device has changed the library while this device has unsaved edits, the app keeps the local edits in memory and shows a conflict message. Use `Load cloud version` only if you intend to discard those unsaved local edits.

## Password reset

The sign-in screen includes **Forgot password?**. The user enters their account email and receives a Supabase recovery email. The email link returns to the app's `/reset-password` page, where they can set and confirm a new password.

Before testing this feature:

1. In Supabase, open **Authentication → URL Configuration**.
2. Set **Site URL** to your deployed Netlify site (for example, `https://your-site.netlify.app`).
3. Add the exact recovery redirect URL to **Redirect URLs**, including `https://your-site.netlify.app/reset-password`. For local development, also allow `http://localhost:3000/reset-password`.
4. In **Authentication → Email Templates**, check that the Reset Password template uses Supabase's recovery link (`{{ .ConfirmationURL }}`) or the current supported recovery URL format.
5. Request a reset from the app, open the email on the same browser, and complete the password change. Supabase may send the email to spam or throttle repeated requests.

The recovery redirect is generated from the app's current origin. Add each origin you actually use to Supabase's allowlist; do not use a broad wildcard in production.
