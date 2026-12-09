# RISHTA24 - Release Checklist

## Pre-Submission Status

### Security Fixes (Blockers)
- [x] **B1** Hardcoded secrets removed from `env.ts` - all secrets via `requireEnv()`
- [x] **B2** OTP bypass removed - random 6-digit OTP, no hardcoded '123456'
- [x] **B3** Account deletion API - `DELETE /api/auth/delete-account` deletes all user data
- [x] **B6** EAS build config - Android production builds as AAB, `autoIncrement: true`
- [x] **B7** Demo login button removed from LoginScreen
- [x] **B8** Payment signature bypass removed - no dev/demo bypasses
- [x] **B9** Privacy Policy + Terms of Service screens added (LegalScreen.tsx)
- [x] **B10** iOS PrivacyInfo.xcprivacy manifest configured in app.json
- [x] **B11** CORS restricted to env-based allowed origins (no wildcard)
- [x] **B12** Web account deletion page at `/delete-account.html`
- [x] **B13** Morgan HTTP logging limited to development mode only

### Expo / Build
- [x] Expo SDK upgraded from 52 to 58
- [x] React Native 0.88.1, React 19.3.0
- [x] React Navigation v7
- [x] expo-doctor: 20/20 checks pass
- [x] Android bundle compiles successfully
- [x] RECORD_AUDIO permission removed from app.json
- [x] Splash screen moved to expo-splash-screen plugin (SDK 58 format)

### Store Submission Documents
- [x] STORE_LISTING.md with full descriptions, keywords, data safety answers
- [x] Reviewer demo account: `demo@rishta24.test` / `Password123!`
- [x] Admin password changed to strong password
- [x] Screenshot size requirements documented

---

## Before Submitting to Stores

### Apple App Store
- [ ] **Apple Developer Account** ($99/year) active
- [ ] **App Store Connect** listing created with info from STORE_LISTING.md
- [ ] **Screenshots** uploaded for required device sizes (iPhone 16 Pro Max, iPhone 16 Pro, iPhone SE)
- [ ] **App Privacy** nutrition label filled (see STORE_LISTING.md)
- [ ] **Age Rating** set to 17+ (dating/matchmaking apps)
- [ ] **Content Rights** declaration completed
- [ ] **Account Deletion URL** added: `https://rishta24-backend.onrender.com/delete-account.html`
- [ ] **Review Notes** include demo account credentials from STORE_LISTING.md
- [ ] **EAS Build** run: `npx eas build --platform ios --profile production`
- [ ] Build uploaded to App Store Connect
- [ ] **In-App Purchases** (Apple IAP) configured if premium features enabled

### Google Play Store
- [ ] **Google Play Console** account ($25 one-time) active
- [ ] **Store listing** created with info from STORE_LISTING.md
- [ ] **Screenshots** uploaded (min 1080x1920)
- [ ] **Feature graphic** (1024x500) uploaded
- [ ] **Data Safety** form completed (see STORE_LISTING.md)
- [ ] **Content Rating** questionnaire submitted (expect: Teen)
- [ ] **Target API level** 36 (handled by Expo SDK 58 EAS build)
- [ ] **App signing** key registered with Google Play
- [ ] **EAS Build** run: `npx eas build --platform android --profile production`
- [ ] AAB uploaded to Play Console (Internal Testing track first)
- [ ] **Google Play Billing** configured if premium features enabled

### Backend / Server
- [ ] **Render deployment** updated with latest server code
- [ ] **Environment variables** set on Render (MONGO_URI, JWT secrets, Razorpay keys)
- [ ] **MongoDB Atlas** production cluster ready
- [ ] **Demo account** seeded on live database (see below)
- [ ] **Web deletion page** accessible at live URL
- [ ] **CORS** configured with production mobile app URL

### Demo Account on Live DB
Run the safe seed on the production database:
```bash
# From server directory, with production .env (must include ADMIN_PASSWORD):
npm run seed:demo
```
This creates:
- Demo user: `demo@rishta24.test` / `Password123!` (Kabir Kapoor, premium, verified)
- Admin: `admin@rishta24.test` / password from ADMIN_PASSWORD env var
- 10 seed profiles (5 women, 5 men) with photos

---

## Still To Do (Not Blocking v1.0 Submission)

### Recommended Before Launch
- [ ] **B4** Apple IAP / Google Play Billing integration for premium subscriptions
- [ ] **B5** Sign in with Apple (only if social login is added)
- [ ] **M7** Real OTP provider (SMS gateway like MSG91/Twilio) instead of console-logged OTPs
- [ ] **M8** Content moderation - AI or manual review of profile photos/text
- [ ] **M9** Push notifications (expo-notifications)
- [ ] **M12** Offline handling / network error states
- [ ] **M13** Real profile photo upload (currently using Unsplash placeholder URLs)

### Nice to Have
- [ ] App icon and splash screen with final branding
- [ ] Screenshot automation for store listings
- [ ] Crashlytics / Sentry error monitoring
- [ ] Analytics (Firebase / Mixpanel)
- [ ] Deep linking support
- [ ] App rating prompt

---

## Build Commands

```bash
# Development (Expo Go)
cd mobile
npx expo start -c

# Preview build (APK for internal testing)
npx eas build --platform android --profile preview

# Production build (AAB for Play Store)
npx eas build --platform android --profile production

# Production build (iOS for App Store)
npx eas build --platform ios --profile production

# Submit to stores
npx eas submit --platform android
npx eas submit --platform ios
```

## Key URLs
- Backend API: `https://rishta24-backend.onrender.com`
- Health check: `https://rishta24-backend.onrender.com/api/health`
- Account deletion: `https://rishta24-backend.onrender.com/delete-account.html`
