# ✅ Mood Meter - Quick Start Checkliste

## 📦 Setup (5 Minuten)

```bash
# 1. Ordner erstellen
mkdir mood-meter
cd mood-meter
mkdir public

# 2. Dateien rein (aus /outputs)
# - backend.js → Root
# - frontend.html → public/index.html (WICHTIG: Umbenennen!)
# - package.json → Root
# - .env.example → .env (Root)

# 3. Dependencies
npm install

# 4. Gmail App-Passwort
# Öffne: https://myaccount.google.com/apppasswords
# Wähle: Mail + Windows PC (oder dein Device)
# Kopiere: 16-stelliges Passwort

# 5. .env ausfüllen
nano .env
# oder: code .env (VS Code)
# oder: edit .env (Windows)

# Inhalt:
GMAIL_USER=deine-email@gmail.com
GMAIL_PASS=jndk jysd kdsn dsoy
PORT=3000
APP_URL=http://localhost:3000
NODE_ENV=development

# 6. Starten!
npm start

# 7. Browser
http://localhost:3000
```

---

## 🧪 Test-Workflow

```
1. Öffne http://localhost:3000
2. Klick auf Rad → Wähle Emotion
3. Gib deine Test-E-Mail ein → "Speichern"
4. Check deine E-Mail (sollte Link enthalten)
5. Klick Link in E-Mail
6. Daten sollten laden ✓
7. Teste nächste Tag-Zeit-Erinnerung (manuell ändern in DB)
```

---

## ⚠️ Häufige Fehler

### `Cannot GET /`
**Problem:** frontend.html nicht als index.html im `public/` Ordner
**Lösung:** 
```bash
mv public/frontend.html public/index.html
```

### Gmail-Fehler: "Invalid login credentials"
**Problem:** Falsches Passwort
**Lösung:**
```
1. Nur App-Passwort verwenden (nicht normales Gmail-Passwort!)
2. 2FA in Gmail aktivieren
3. Neues App-Passwort generieren
4. .env neu speichern
5. Backend neustarten: npm start
```

### "Cannot GET /?token=abc123"
**Problem:** Frontend wird nicht served
**Lösung:**
```bash
# Prüfe ob index.html im public/ Ordner
ls public/
# Sollte zeigen: index.html

# Dann Backend neustarten
npm start
```

### Erinnerungen kommen nicht
**Problem:** Cron-Job läuft nicht / Backend nicht 24/7 aktiv
**Lösung:** Backend muss immer laufen
```bash
# Lokal: npm start
# Production: systemd Service oder PM2
npm install -g pm2
pm2 start backend.js
pm2 save
```

---

## 📁 Finale Ordnerstruktur

```
mood-meter/
├── backend.js              ← Node.js Server
├── package.json            ← Dependencies
├── .env                    ← GEHEIM! (nicht in Git)
├── .gitignore              ← .env, node_modules, mood.db
├── public/
│   └── index.html          ← Frontend (umbenannt!)
├── mood.db                 ← SQLite (wird erstellt)
├── node_modules/           ← npm packages
└── SETUP.md                ← Diese Datei
```

---

## 🚀 Deployment (später)

Wenn lokales Testing funktioniert:

```bash
# Option 1: Railway (einfachste)
# → Gehe zu railway.app
# → Verbinde GitHub Repo
# → Deploy!

# Option 2: Heroku
heroku create mood-meter-app
heroku config:set GMAIL_USER=... GMAIL_PASS=...
git push heroku main

# Option 3: VPS (DigitalOcean, Linode)
# → SSH rein
# → npm install + npm start
# → PM2 zum Auto-Restart
```

---

## 💡 Tipps

✅ **Lokales Testing:**
```bash
# Terminal 1:
npm start

# Terminal 2:
curl http://localhost:3000/api/stats/test@example.com
```

✅ **Datenbank-Zugriff:**
```bash
sqlite3 mood.db
> SELECT * FROM moods;
> SELECT * FROM users;
```

✅ **Logs sehen:**
```bash
# Backend gibt automatisch Logs aus:
npm start
# Schau auf Console für Erinnerungen & E-Mails
```

---

## ✨ Fertig!

Wenn alles klappt:
- [ ] Frontend lädt auf http://localhost:3000
- [ ] Rad klicken öffnet Modal
- [ ] Emotion wählen funktioniert
- [ ] "Speichern" sendet E-Mail
- [ ] Link in E-Mail funktioniert
- [ ] Daten werden geladen
- [ ] Morgen-Erinnerung ist konfiguriert

**Du bist ready to go!** 🚀

---

**Noch Fragen?** Schreib mir! 😊
