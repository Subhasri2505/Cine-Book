# 🎬 CineBook - MERN Stack Movie Booking App
## Complete Step-by-Step Deployment Guide

---

## 📁 PROJECT STRUCTURE

```
movie-booking/
├── backend/
│   ├── models/         → User, Movie, Show, Booking
│   ├── routes/         → auth, movies, shows, bookings
│   ├── middleware/     → auth.js (JWT)
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    └── src/
        ├── components/ → Navbar, MovieCard
        ├── pages/      → Home, MovieDetail, SeatSelection,
        │                  BookingConfirmation, MyBookings, Login, Register
        ├── context/    → AuthContext.js
        ├── utils/      → api.js
        └── App.js
```

---

## ✅ FEATURES

- 🎥 Browse movies with genre filter & search
- 🎫 Interactive seat selection (A1–J10 grid)
- 👤 User authentication (JWT)
- 📋 View & cancel bookings
- 🌱 One-click seed data for movies & shows
- 📱 Fully responsive design

---

## 🚀 PHASE 1: LOCAL DEVELOPMENT SETUP

### Step 1: Install Prerequisites

Make sure these are installed on your machine:
- **Node.js** v18+ → https://nodejs.org
- **Git** → https://git-scm.com

```bash
# Verify installations
node --version   # should show v18.x or higher
npm --version    # should show 9.x or higher
git --version
```

---

### Step 2: Set Up Project

```bash
# Clone/copy project, then navigate in
cd movie-booking
```

---

### Step 3: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Edit the `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/moviebooking
JWT_SECRET=mysupersecretkey123456789
FRONTEND_URL=http://localhost:3000
PORT=5000
```

**Start backend:**
```bash
npm run dev
# ✅ Server running on port 5000
# ✅ MongoDB Connected
```

---

### Step 4: Frontend Setup

```bash
# Open a NEW terminal, navigate to frontend
cd movie-booking/frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

**Start frontend:**
```bash
npm start
# ✅ Opens http://localhost:3000
```

---

### Step 5: Seed Data

1. Open http://localhost:3000
2. Click the **"+ Load Sample Movies"** button on the home page
3. This seeds 6 movies + shows for the next 7 days ✅

---

## 🌐 PHASE 2: DEPLOY BACKEND TO RENDER

Render is free and deploys Node.js apps with zero config.

### Step 1: Push Code to GitHub

```bash
# Create a GitHub repo at https://github.com/new
# Name it: movie-booking-app

# In your project root
git init
git add .
git commit -m "Initial commit - Movie Booking App"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/movie-booking-app.git
git push -u origin main
```

---

### Step 2: Set Up MongoDB Atlas (Free Cloud Database)

1. Go to https://www.mongodb.com/atlas
2. Click **"Try Free"** → create an account
3. Click **"Build a Database"** → choose **FREE M0 tier**
4. Choose any cloud provider & region → click **Create**
5. **Create a database user:**
   - Username: `movieapp`
   - Password: `yourpassword123` (save this!)
   - Click "Create User"
6. **Add IP Whitelist:**
   - Click "Add IP Address"
   - Click **"Allow Access from Anywhere"** → `0.0.0.0/0`
   - Click Confirm
7. Click **"Connect"** → **"Connect your application"**
8. Copy the connection string, e.g.:
   ```
   mongodb+srv://movieapp:yourpassword123@cluster0.abc123.mongodb.net/moviebooking
   ```

---

### Step 3: Deploy Backend on Render

1. Go to https://render.com → **Sign up with GitHub**
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repo: `movie-booking-app`
4. Configure:
   - **Name:** `cinebook-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
5. Click **"Add Environment Variables"** and add:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | `mongodb+srv://movieapp:yourpassword123@cluster0.abc123.mongodb.net/moviebooking` |
| `JWT_SECRET` | `cinebook_super_secret_jwt_key_2024` |
| `FRONTEND_URL` | *(leave blank for now, update after frontend deploy)* |
| `PORT` | `5000` |
| `NODE_ENV` | `production` |

6. Click **"Create Web Service"**
7. Wait ~3 minutes for deployment
8. ✅ Your backend URL will be: `https://cinebook-backend.onrender.com`

**Test it:** Open `https://cinebook-backend.onrender.com` → should see `"Movie Booking API is running!"`

---

## 🌐 PHASE 3: DEPLOY FRONTEND TO VERCEL

Vercel is the best free platform for React apps.

### Step 1: Install Vercel CLI (or use web dashboard)

```bash
npm install -g vercel
```

### Step 2: Build and Deploy

**Option A: Via CLI**
```bash
cd movie-booking/frontend
vercel login   # sign in with GitHub
vercel         # deploy

# When prompted:
# Set up project? Y
# Project name: cinebook-frontend
# Directory: ./  (press enter)
# Override build settings? N

# Get your URL: https://cinebook-frontend.vercel.app
```

**Option B: Via Dashboard (easier)**
1. Go to https://vercel.com → Sign in with GitHub
2. Click **"New Project"**
3. Import `movie-booking-app` repo
4. Configure:
   - **Framework:** Create React App
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
5. Add **Environment Variable:**
   - `REACT_APP_API_URL` = `https://cinebook-backend.onrender.com/api`
6. Click **"Deploy"**
7. ✅ Your frontend URL: `https://cinebook-frontend.vercel.app`

---

### Step 3: Update CORS on Backend

Go back to **Render Dashboard** → Your backend service → **Environment** tab:

Update `FRONTEND_URL`:
```
FRONTEND_URL=https://cinebook-frontend.vercel.app
```

Render will auto-redeploy. ✅

---

## 🔧 PHASE 4: SEED DATA IN PRODUCTION

Once both are deployed:

1. Open your Vercel frontend URL
2. Click **"+ Load Sample Movies"** on the home page
3. 6 movies + shows will be loaded into your Atlas database ✅

---

## 🎯 FINAL CHECKLIST

| Step | What to check |
|------|--------------|
| ✅ Backend | `https://your-backend.onrender.com` shows API message |
| ✅ MongoDB | Atlas cluster shows connection in logs |
| ✅ Frontend | App loads at Vercel URL |
| ✅ Register | Create a user account |
| ✅ Login | Sign in works |
| ✅ Movies | Seed data loaded |
| ✅ Booking | Select show → seats → confirm |
| ✅ My Bookings | Booking appears in history |

---

## 🔑 DEFAULT TEST CREDENTIALS

After seeding, register any account at `/register` — there's no preset admin.

**To make yourself admin**, use MongoDB Atlas UI:
1. Go to Atlas → Browse Collections → users
2. Find your user → Edit → set `role` to `"admin"`

---

## 🐛 TROUBLESHOOTING

**CORS Error on Frontend:**
- Make sure `FRONTEND_URL` in backend env matches your Vercel URL exactly

**MongoDB Connection Failed:**
- Check Atlas IP Whitelist: add `0.0.0.0/0`
- Verify `MONGODB_URI` has correct username/password

**Render Free Tier Sleeps:**
- Free Render instances spin down after 15 min of inactivity
- First load after sleep takes ~30 seconds
- Upgrade to Starter ($7/mo) to avoid this

**React Build Fails:**
- Ensure `REACT_APP_API_URL` env variable is set in Vercel

**Seats Already Booked Error:**
- Someone else booked those seats. Refresh the show page.

---

## 💰 FREE TIER LIMITS

| Service | Limit | Notes |
|---------|-------|-------|
| Render | 750 hrs/month | Sleeps after 15 min |
| MongoDB Atlas | 512 MB storage | Plenty for a demo app |
| Vercel | Unlimited deploys | No limits on hobby tier |

---

## 🚀 SCALING (Optional Upgrades)

- **Render Starter** ($7/mo) → No sleep, faster builds
- **Atlas M2** ($9/mo) → 2GB storage, no sleep
- **Stripe Integration** → Real payments (key already in .env.example)
- **Admin Panel** → Add movie/show management UI
- **Email Confirmation** → Add Nodemailer for booking emails

---

## 📦 QUICK COMMANDS REFERENCE

```bash
# Local dev
cd backend && npm run dev      # Start backend on :5000
cd frontend && npm start       # Start frontend on :3000

# Deploy updates
git add . && git commit -m "update" && git push
# Render & Vercel auto-deploy on push ✅
```

---

*Built with ❤️ using MongoDB • Express • React • Node.js*
