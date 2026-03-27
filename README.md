# 🌿 Twiki v2 — Full Production App

> Universal AI wellness coach · Android + iOS · Free & Pro $5/month

---

## 📁 Project Structure

```
TwikiV2/
├── App.js                          ← Entry point + auth + paywall modal
├── app.json                        ← Expo config
├── package.json                    ← Dependencies
├── babel.config.js
├── supabase/
│   ├── schema.sql                  ← ⭐ Run this first in Supabase!
│   └── functions/ai-proxy/         ← Secure Claude API proxy
└── src/
    ├── theme/index.js              ← Colors, fonts, spacing, FREE_LIMITS
    ├── store/index.js              ← Zustand global state
    ├── services/
    │   ├── supabase.js             ← DB + Auth services
    │   └── ai.js                   ← Claude AI (via Edge Function)
    ├── components/index.js         ← Shared UI components
    ├── navigation/index.js         ← React Navigation
    └── screens/
        ├── AuthScreens.js          ← Login · Signup · Reset Password
        ├── PaywallScreen.js        ← Pro $5/month upgrade screen
        └── MainScreens.js          ← Dashboard · Tasks · Coach · Journal · Profile
```

---

## 🚀 Setup (Step by Step)

### Step 1 — Install Node.js
Download from https://nodejs.org (LTS version)

### Step 2 — Setup Supabase (Free)
1. Go to https://supabase.com → Create free account → New project
2. Go to **SQL Editor** → Paste `supabase/schema.sql` → Run ✅
3. Go to **Project Settings → API** → Copy:
   - `Project URL` → paste in `src/services/supabase.js` as `SUPABASE_URL`
   - `anon public` key → paste as `SUPABASE_ANON_KEY`

### Step 3 — Deploy AI Proxy (Secure)
```bash
npm install -g supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy ai-proxy
supabase secrets set ANTHROPIC_API_KEY=sk-ant-YOUR_KEY
```

### Step 4 — Install & Run
```bash
cd TwikiV2
npm install
npx expo start
```
Download **Expo Go** on phone → Scan QR → Done! 📱

---

## 💎 Free vs Pro Features

| Feature | Free | Pro $5/mo |
|---------|------|-----------|
| AI Coach messages | 10/day | Unlimited |
| Journal entries | 5/month | Unlimited |
| AI journal analysis | 🔒 Locked | ✅ Full |
| Smart task AI sort | 🔒 Locked | ✅ Full |
| Analytics dashboard | Basic | Advanced |

---

## 📱 Build APK (Android)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview   # Test APK
eas build --platform android --profile production # Play Store
```

## 🍎 Build for iOS
```bash
eas build --platform ios
# Requires Apple Developer account ($99/year)
```

---

## 💰 Monetization (Production)

Replace the mock upgrade in `App.js` with RevenueCat:
```bash
npm install react-native-purchases
```
Then configure RevenueCat at https://revenuecat.com with:
- Product ID: `twiki_pro_monthly` — $5.00/month
- 7-day free trial enabled

---

## 🎨 Design System

- **Theme**: Deep space dark `#080B10` + Emerald `#10D9A0` + Gold `#F5C842`
- **Fonts**: Playfair Display (headings) + DM Sans (body)
- **Pro theme**: Gold accent activates when user upgrades
- **Universal design**: Gender-neutral, for everyone

---

Built with ❤️ using Expo + Supabase + Claude AI
