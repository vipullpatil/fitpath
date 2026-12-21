# FitPath Coach

A personal diet, workout and progress coach. Users sign in, fill in their body, health conditions, food habits, country, budget and what exercise they can do, and get:

- a daily meal plan from their own cuisine, sized to a safe calorie target
- a weekly workout plan (weights, running, cycling, calisthenics, bodyweight, or a guided plan for complete beginners), with safe swaps for health conditions
- separate pages for today's overview, the day's plan (diet + workout) and a check-in page to tick meals and workouts, log extra activity and extra food, with a "Day complete" mark and 14-day strip
- a daily tracker (weight, water, steps, sleep, meals, workouts) with a trend chart and weekly advice
- medical report upload: Claude reads the lab values, the user confirms them, and FitPath flags results and suggests conditions
- a meal builder with ~125 Indian/Maharashtrian foods (roti, every bhakri, rice, varan, beans and legumes, sabji, single salad items…) with quantities and live calories, protein, carbs, fat and fibre; use it to log meals or replace any planned meal
- meal photos: Claude estimates calories and protein, the user confirms, and it adds to the day's log
- an AI coach that knows the user's plan
- skin & hair guidance, Ayurvedic (dosha) guidance, and swaps based on what the user eats now
- animated exercise demonstrations (original SVG illustrations in `figures.js`) and a front/back muscle map for every exercise (`muscles.js`)
- drop-in support for licensed realistic 3D animations: see `media/README.md` for the list of exercises and how to add files

## How it's built

No framework and no build step.

| Part | What | Where |
|---|---|---|
| Website | Plain HTML/CSS/JS | `index.html`, `app.js` (UI), `engine.js` (plan maths), `data.js` (foods, conditions, exercises, lab tests, Ayurveda, skin & hair), `figures.js` (exercise animations) |
| Sign-in + database | Supabase (email link, optional Google) | `cloud.js` (browser), `supabase/schema.sql` |
| Server functions | Vercel Node functions | `api/coach.js`, `api/read-report.js`, `api/food-photo.js`, `api/delete-account.js`, `api/config.js` |
| AI | Anthropic Claude API, called only from the server | `api/_lib.js` |

The Claude API key and the Supabase service key live only in Vercel's environment variables, never in the browser. Each user can read and write only their own row (row-level security). AI use is capped per user per day.

If `/api/config` isn't set up (for example when you open `index.html` straight from disk), the app still works in on-device mode without sign-in, sync or AI.

## Save data on GitHub Pages (no Vercel needed)

Like the i-Trace site, FitPath can save each person's data straight from GitHub Pages to Supabase:

1. Do **Supabase steps 1–2** below (create the project, run `supabase/schema.sql`).
2. In **Authentication → URL Configuration**, set Site URL to `https://vipullpatil.github.io/fitpath/` and add the same address to Redirect URLs.
3. Copy the **Project URL** and the **anon / publishable** key into `config.js`, then push.

Users then sign in with an emailed link and their profile, plan, logs, reports and challenge sync across devices. Each person can only read and write their own row. The AI coach, report reading and meal-photo estimates still need the Vercel setup (they use your Claude API key on a server). On GitHub Pages, "Delete account" deletes the person's data; remove the login itself in Supabase → Authentication → Users if they ask.

---

## Set it up with AI features (about 30 minutes)

### 1. Supabase (database and sign-in)
1. Create a free project at <https://supabase.com>.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` and click **Run**.
3. **Project Settings → API** (or **API Keys**): copy
   - the **Project URL**
   - the **anon / publishable** key (public)
   - the **service_role / secret** key (secret: never put it in code or share it)
4. **Authentication → URL Configuration**: after step 3 below, set **Site URL** to your Vercel address (e.g. `https://fitpath.vercel.app`) and add the same address to **Redirect URLs**.
5. Email sign-in works out of the box, but Supabase's built-in email sender has a very low hourly limit. Before inviting more than a few friends, add your own SMTP under **Authentication → Emails → SMTP settings** (Resend, Brevo, Postmark and similar have free tiers).

### 2. Anthropic (the coach and report reading)
1. Create an account at <https://console.anthropic.com>, add billing, and **set a monthly spending limit**.
2. Create an API key.
3. Usage is per request. The daily caps in step 3 (`COACH_DAILY_LIMIT`, `REPORT_DAILY_LIMIT`) stop one user from running up your bill.

### 3. Vercel (hosting)
1. At <https://vercel.com>, **Add New → Project → Import** this GitHub repo.
2. Framework preset: **Other**. Leave the build and output settings empty.
3. **Environment Variables**: add every variable from `.env.example`:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | Supabase Project URL |
   | `SUPABASE_ANON_KEY` | anon / publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key |
   | `ANTHROPIC_API_KEY` | your Claude API key |
   | `ANTHROPIC_MODEL` | optional, default `claude-sonnet-5-5` |
   | `COACH_DAILY_LIMIT` | optional, default 30 questions per user per day |
   | `REPORT_DAILY_LIMIT` | optional, default 5 reports per user per day |
   | `FOOD_DAILY_LIMIT` | optional, default 15 meal-photo checks per user per day |
   | `GOOGLE_LOGIN` | `true` only after step 4 |

4. **Deploy**. Your site is live at `https://<project>.vercel.app`. Go back to Supabase step 1.4 and add this address.

### 4. Optional: "Continue with Google"
1. In Google Cloud Console, create an OAuth client (Web application). Add Supabase's callback URL (shown in **Supabase → Authentication → Providers → Google**) as an authorised redirect URI.
2. Paste the client ID and secret into Supabase's Google provider and enable it.
3. Set `GOOGLE_LOGIN=true` in Vercel and redeploy.

### 5. Share it
Send the link. On a phone, friends can use **Add to Home Screen** to install it like an app.

---

## Updating
Push to `main` and Vercel redeploys automatically.

## Run locally
```bash
npm i -g vercel
vercel link        # connect to your Vercel project
vercel env pull    # downloads the environment variables into .env.local
vercel dev         # http://localhost:3000
```
Add `http://localhost:3000` to Supabase's Redirect URLs to sign in locally.

## Before you invite strangers
- Have a registered dietitian or doctor review the content in `data.js` (foods, condition guidance, lab ranges) and `engine.js` (calorie rules).
- Keep the "not medical advice" wording, and update `privacy.html` with your contact details.
- Check health-data privacy rules for where your users live (for example India's DPDP Act, GDPR in the EU/UK).

## Safety rules built in
- Users can pick 0.25–3 kg a week, but the plan never goes more than 1,000 kcal a day below maintenance, about 1% of body weight a week, or below 1,200 (women) / 1,500 (men) kcal. When the chosen pace isn't safe, the app shows the fastest safe pace and explains why.
- Targets below a healthy BMI are blocked. Under-18s, pregnancy, an overactive thyroid and an underweight BMI get maintenance calories.
- Users who select an eating disorder see no calorie numbers or weight targets, and the coach is told not to discuss them.
- Joint, back, heart and blood-pressure conditions remove high-impact moves, heavy spinal loading or maximal efforts.

## Install FitPath as an app (free, no store, no subscription)

FitPath is a Progressive Web App: it installs from the website, opens full-screen with its own icon, and works offline.

- **iPhone / iPad:** open https://vipullpatil.github.io/fitpath/ in Safari → Share → **Add to Home Screen** → Add.
- **Android:** open the link in Chrome → ⋮ menu → **Install app**.
- **Mac:** Safari → File → **Add to Dock**. **Windows / Mac Chrome or Edge:** the install icon in the address bar.

The download button in the top bar shows these steps on each device.

### Optional: an Android APK file (free)
1. Go to https://www.pwabuilder.com and enter `https://vipullpatil.github.io/fitpath/`.
2. Choose **Package for stores → Android → Generate package** (free, no account needed).
3. Download the zip, then upload the `.apk` to this repo's **Releases** page so friends can download and install it (they need to allow "Install unknown apps").

Publishing in the stores costs money: Google Play charges a one-time $25 developer fee, and the Apple App Store needs a $99/year developer membership. The home-screen install above gives the same app on iPhone for free.
