# 🎯 Mood Meter - Komplette Setup-Anleitung

## 📋 Was du bekommst:

✅ **Magic Links** - Keine Accounts nötig  
✅ **Gmail SMTP** - 500 E-Mails/Tag kostenlos  
✅ **SQLite** - Einfache Datenbank (1 Datei)  
✅ **Automatische Erinnerungen** - Zur gleichen Zeit  
✅ **24h Link-Gültigkeit** - Mit Warnung  
✅ **Responsive Design** - Handy + Desktop  

---

## 🚀 Quick Start (lokale Entwicklung)

### 1️⃣ Node.js installieren
```bash
# Von https://nodejs.org/ herunterladen
node --version  # v18+
npm --version   # 9+
```

### 2️⃣ Projekt-Ordner erstellen
```bash
mkdir mood-meter
cd mood-meter

# Dateien kopieren:
# - backend.js
# - frontend.html
# - package.json-mood (umbenennen zu package.json)
# - .env.example-mood (umbenennen zu .env)
```

### 3️⃣ Dependencies installieren
```bash
npm install
```

### 4️⃣ Gmail konfigurieren

**WICHTIG:** Gmail benötigt ein **App-Passwort**, nicht dein normales Passwort!

**Schritt-für-Schritt:**
1. Öffne: https://myaccount.google.com/apppasswords
2. Wähle:
   - App: **Mail**
   - Device: **Windows PC** (oder dein Gerät)
3. Klick "Generate"
4. Kopiere das **16-stellige Passwort**
5. Speichern in `.env`:
```env
GMAIL_USER=deine-email@gmail.com
GMAIL_PASS=jndk jysd kdsn dsoy  # Das 16-stellige Passwort
PORT=3000
APP_URL=http://localhost:3000
```

### 5️⃣ Backend starten
```bash
npm start
```

Sollte so aussehen:
```
✓ SQLite verbunden
✓ Gmail verbunden

==========================================
🎯 Mood Meter Backend läuft!
==========================================
Port: 3000
E-Mail: deine-email@gmail.com
Datenbank: SQLite (mood.db)

Erinnerungen: AKTIV (täglich zur Nutzer-Zeit)
Link-Gültigkeit: 24 Stunden
==========================================
```

### 6️⃣ Frontend öffnen
```bash
# Einfach im Browser öffnen:
file:///pfad/zu/frontend.html

# ODER: Server mit Python starten (besser)
python -m http.server 8000
# Dann: http://localhost:8000/frontend.html
```

---

## 📧 Wie es funktioniert:

### User Flow:

```
1. Frontend: Emotion wählen → E-Mail eingeben
   ↓
2. Backend: Stimmung speichern → Magic Link generieren → E-Mail versenden
   ↓
3. User erhält E-Mail mit Link (24h gültig) + ⏰ Warnung
   ↓
4. User klickt Link → Token wird validiert → Daten laden
   ↓
5. Morgen gleiche Zeit: Automatische Erinnerungs-E-Mail
   ↓
6. Link wird automatisch erneuert für nächsten Tag
```

---

## 🌐 Deployment in die Cloud

### Option 1: Railway.app (empfohlen - einfachste)

```bash
# 1. Account erstellen: https://railway.app
# 2. GitHub verbinden
# 3. Neues Projekt erstellen
# 4. Repository verbinden
# 5. ENV-Variablen im Dashboard setzen:
#    GMAIL_USER=...
#    GMAIL_PASS=...
#    APP_URL=https://dein-project.railway.app
# 6. Auto-Deploy bei Push!
```

### Option 2: Heroku

```bash
# 1. Heroku CLI installieren
heroku login
heroku create mood-meter-app

# 2. ENV-Variablen setzen
heroku config:set GMAIL_USER=... GMAIL_PASS=... -a mood-meter-app
heroku config:set APP_URL=https://mood-meter-app.herokuapp.com

# 3. Deploy
git push heroku main
```

### Option 3: VPS (Linode, DigitalOcean)

```bash
# 1. SSH ins Server
ssh root@deine-ip

# 2. Node.js installieren
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 3. Projekt clonen
cd /home
git clone https://github.com/dein-repo/mood-meter.git
cd mood-meter

# 4. Dependencies + Start
npm install
# .env ausfüllen!
npm start

# 5. Mit systemd als Service starten
sudo nano /etc/systemd/system/mood-meter.service
```

**systemd Service Datei:**
```ini
[Unit]
Description=Mood Meter Backend
After=network.target

[Service]
Type=simple
User=nodejs
WorkingDirectory=/home/mood-meter
ExecStart=/usr/bin/node /home/mood-meter/backend.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable mood-meter
sudo systemctl start mood-meter
sudo systemctl status mood-meter
```

---

## 🔒 Sicherheit & Best Practices

### ✅ DO:
- `.env` NICHT in Git committen (`.gitignore` eintragen!)
- HTTPS in Production (Let's Encrypt kostenlos)
- Regelmäßig Backups von `mood.db` machen
- Rate Limiting für API (in Produktion hinzufügen)
- CORS konfigurieren (nur deine Domain)

### ❌ DON'T:
- Gmail-Passwort in Code hardcoden
- `mood.db` öffentlich zugänglich machen
- E-Mail-Logs speichern (datenschutz!)
- Zu viele E-Mails = Gmail-Blockade nach 500/Tag

---

## 🐛 Troubleshooting

### Gmail funktioniert nicht
```
Fehler: "Invalid login credentials"
Lösung: 
- App-Passwort prüfen (nicht normales Gmail-Passwort!)
- 2FA aktivieren in Gmail-Account
- Neues App-Passwort generieren
```

### SQLite DB-Fehler
```
Fehler: "database is locked"
Lösung:
- Node.js neustarten
- mood.db löschen (von vorne beginnen)
```

### Magic Links funktionieren nicht
```
Fehler: "Token ungültig"
Lösung:
- Token ist älter als 24h (neu generieren)
- Link wurde doppelt geklickt (nur 1x gültig)
```

### Erinnerungen kommen nicht
```
Fehler: Keine E-Mails um geplante Zeit
Lösung:
- Backend läuft? (npm start)
- Cron-Job prüfen (Node läuft 24/7?)
- Gmail Rate Limits überprüft? (500/Tag?)
```

---

## 📊 Datenbank-Struktur

```sql
-- moods: Alle Stimmungs-Einträge
id | email | emotion | x | y | emoji | createdAt

-- magic_tokens: Magic Links
token | email | expiresAt | usedAt

-- users: Nutzer für Erinnerungen
email | lastMoodTime | lastMoodEmoji | createdAt
```

### SQL Queries zum Testen:

```bash
# Frontend öffnen und Stimmung speichern
# Dann in Terminal:
sqlite3 mood.db

# Alle Stimmungen
> SELECT * FROM moods;

# Alle Nutzer
> SELECT * FROM users;

# Gültige Tokens
> SELECT * FROM magic_tokens WHERE expiresAt > datetime("now");
```

---

## 📈 Skalierung

Wenn du 10,000+ Nutzer hast:

1. **Datenbank migrieren:** SQLite → PostgreSQL (Supabase)
2. **E-Mail Provider:** Gmail → SendGrid / Postmark (zuverlässiger)
3. **Caching:** Redis (für häufige Requests)
4. **Load Balancing:** Mehrere Backend-Instanzen

---

## 🎉 Fertig!

Dein Mood Meter läuft! 🚀

**Nächste Schritte:**
- [ ] Lokal testen (localhost:3000)
- [ ] Gmail konfigurieren
- [ ] Test-E-Mail senden
- [ ] In Cloud deployen (Railway/Heroku)
- [ ] Custom Domain einrichten
- [ ] SSL Zertifikat (HTTPS)
- [ ] Monitoring (E-Mails, API-Fehler)

---

## 📞 Support

Fragen? Öffne ein Issue oder schreib mir! 😊

---

**Made with ❤️**  
Mood Meter v1.0
