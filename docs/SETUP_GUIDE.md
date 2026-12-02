# ATTENDIFY — Local Setup Guide

## Prerequisites
- Node.js v20+ (tested on v24.17.0)
- MongoDB 4.4+ running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

## Starting MongoDB Locally on Windows
If MongoDB is installed at `C:\Program Files\MongoDB\Server\4.4\bin\mongod.exe` and not running as a service:
```powershell
mkdir C:\data\db -Force
& "C:\Program Files\MongoDB\Server\4.4\bin\mongod.exe" --dbpath C:\data\db
```

## Running the Application
1. Seed Bestlink College of the Philippines demo data:
   ```bash
   npm run seed
   ```
2. Start backend + frontend concurrently:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` and use the quick-fill demo buttons on the login screen.
