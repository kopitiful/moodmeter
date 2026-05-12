# 🎯 Mood Meter Web App - Quick Start Guide

## Features ✨

- **Emotion Wheel**: 2D-Stimmungsrad mit 20+ Emotionen
- **Tägliche Abstimmung**: Nur 1x pro Tag möglich
- **Speicherung**: Lokal im Browser + Backend-Optionen
- **E-Mail-Erinnerungen**: Tägliche Reminder um 9 Uhr
- **Responsive Design**: Perfekt auf Handy & Desktop
- **7-Tage-Historie**: Deine letzten Stimmungen anzeigen

---

## Installation - Option 1: Lokal ohne Backend ⚡

### 1. Rette die HTML-Datei
- Kopiere den Code von der Web App 
- Speichere als `index.html`
- Öffne im Browser - **Fertig!** ✓

Diese Version speichert lokal, aber keine E-Mail-Erinnerungen.

---

## Installation - Option 2: Mit Backend & E-Mail-Erinnerungen 🚀

### 1. Node.js installieren
```bash
# Auf nodejs.org herunterladen
node --version  # v18+
```

### 2. Projekt-Setup
```bash
mkdir mood-tracker
cd mood-tracker

# Dateien kopieren:
# - mood-tracker-backend.js
# - .env.example (umbenennen zu .env)
# - package.json (siehe unten)
```

### 3. package.json erstellen
```json
{
  "name": "mood-tracker",
  "version": "1.0.0",
  "main": "mood-tracker-backend.js",
  "scripts": {
    "start": "node mood-tracker-backend.js",
    "dev": "nodemon mood-tracker-backend.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "nodemailer": "^6.9.7",
    "node-cron": "^3.0.2",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### 4. Dependencies installieren
```bash
npm install
```

### 5. .env Datei konfigurieren
```env
# Gmail-Beispiel:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=deine-email@gmail.com
SMTP_PASS=dein-app-passwort

# 👉 WICHTIG: Gmail App-Passwort generieren:
# 1. https://myaccount.google.com/apppasswords besuchen
# 2. App: "Mail" wählen
# 3. Device: "Windows PC" (oder dein Gerät)
# 4. 16-stelliges Passwort kopieren → SMTP_PASS

SMTP_FROM="Mood Meter <noreply@mood-meter.de>"
APP_URL=http://localhost:3000
PORT=3000
```

### 6. Backend starten
```bash
npm start
```
Backend läuft jetzt auf `http://localhost:3000`

---

## Installation - Option 3: Docker 🐳

### Vereinfachtes Deployment mit Docker
```bash
# Installiere Docker von https://docker.com

# Datei: .env erstellen (wie oben)

# Starten:
docker-compose up -d

# Logs anschauen:
docker-compose logs -f mood-tracker-api

# Stoppen:
docker-compose down
```

---

## Deployment in die Cloud ☁️

### Option A: Heroku (kostenlos)
```bash
# Installiere Heroku CLI
heroku login
heroku create mood-tracker-app

# Secrets setzen:
heroku config:set SMTP_HOST=smtp.gmail.com
heroku config:set SMTP_USER=deine-email@gmail.com
heroku config:set SMTP_PASS=dein-app-passwort
heroku config:set APP_URL=https://mood-tracker-app.herokuapp.com

# Deploy:
git push heroku main
```

### Option B: Railway.app
```bash
# Neuer Account auf https://railway.app
# Verbinde dein GitHub Repo
# Setze ENV-Variablen in Dashboard
# Auto-Deploy bei Push!
```

### Option C: Vercel + Supabase
```bash
# Nutzet Vercel für Frontend, Supabase für Backend
vercel deploy
# Environment in Vercel Dashboard setzen
```

---

## API-Dokumentation 📡

### POST /api/mood
Stimmung speichern:
```bash
curl -X POST http://localhost:3000/api/mood \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "x": 3,
    "y": 4,
    "emotion": "Euphorisch",
    "date": "2024-01-15"
  }'
```

### GET /api/mood/:email
Alle Stimmungen eines Users:
```bash
curl http://localhost:3000/api/mood/user@example.com
```

### GET /api/stats/:email
Statistiken:
```bash
curl http://localhost:3000/api/stats/user@example.com
```

---

## Troubleshooting 🔧

### E-Mails kommen nicht an
- ✓ Gmail App-Passwort überprüfen (nicht normales Passwort!)
- ✓ `SMTP_FROM` ist gültig
- ✓ Docker-Container läuft: `docker-compose ps`
- ✓ Logs checken: `docker-compose logs mood-tracker-api`

### Backend nicht erreichbar
- ✓ Port 3000 frei? `lsof -i :3000`
- ✓ `.env` existiert und korrekt?
- ✓ `npm install` ausgeführt?

### Lokale Stimmungen gehen verloren
- ✓ Browser-LocalStorage löschen ist Schuld: Keine Cookies löschen!
- ✓ Private/Incognito-Mode: LocalStorage funktioniert nur im Normal-Modus

---

## Frontend-Hosting 🌐

Die Web App braucht nur eine `index.html` - sie braucht kein Node!

### Option 1: Kostenlos auf GitHub Pages
```bash
# Dateien zu GitHub laden
# Settings → Pages → main branch
# Fertig! 🎉
```

### Option 2: Vercel (1 Klick)
```bash
# Verbinde GitHub Repo
# Auto-Deploy bei Push
```

### Option 3: Netlify
```bash
# Ziehe index.html in Netlify
# oder verbinde GitHub
```

---

## Sicherheit ⚠️

- **Nie Secrets commiten!** .env in .gitignore eintragen
- **HTTPS überall** - keine HTTP in Produktion
- **CORS konfigurieren** - nur deine Domain erlauben
- **Rate Limiting** - DDoS-Schutz hinzufügen (optional)

---

## Erwiterungen 🚀

- 📊 **Datenbank**: PostgreSQL/Supabase für Persistierung
- 📈 **Dashboard**: Monatliche Statistiken und Trends
- 📱 **Push Notifications**: Statt nur E-Mail
- 🔐 **Authentifizierung**: Benutzer-Login mit OAuth
- 📤 **Export**: CSV/PDF Reports deiner Stimmungen

---

## Support & Feedback

Fragen? Issues? PRs sind willkommen! 🎉
