// Mood Meter Backend
// npm install express cors dotenv nodemailer node-cron sqlite3 uuid

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Frontend als statische Dateien serve
app.use(express.static(path.join(__dirname, 'public')));

// SPA Fallback: Alle unbekannten Routes zum Index (für Magic Links)
app.get('*', (req, res, next) => {
  // API-Requests durchlassen
  if (req.path.startsWith('/api/')) {
    return next();
  }
  // Alles andere: Frontend laden
  const indexPath = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    next();
  }
});

// ============================================
// DATENBANK SETUP (SQLite)
// ============================================

const db = new sqlite3.Database('./mood.db', (err) => {
  if (err) {
    console.error('❌ DB Error:', err);
    process.exit(1);
  }
  console.log('✓ SQLite verbunden');
});

// Tabellen erstellen (beim ersten Start) - mit Error Handling
function initializeDatabase() {
  return new Promise((resolve) => {
    db.serialize(() => {
      db.run(`
        CREATE TABLE IF NOT EXISTS moods (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          emotion TEXT NOT NULL,
          x INTEGER NOT NULL,
          y INTEGER NOT NULL,
          emoji TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) console.error('Error creating moods table:', err);
      });

      db.run(`
        CREATE TABLE IF NOT EXISTS magic_tokens (
          token TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          expiresAt DATETIME NOT NULL,
          usedAt DATETIME
        )
      `, (err) => {
        if (err) console.error('Error creating magic_tokens table:', err);
      });

      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          email TEXT PRIMARY KEY,
          lastMoodTime TEXT,
          lastMoodEmoji TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) console.error('Error creating users table:', err);
      });

      db.run(`CREATE INDEX IF NOT EXISTS idx_email ON moods(email)`, (err) => {
        if (err && !err.message.includes('already exists')) console.error('Error creating index:', err);
      });

      db.run(`CREATE INDEX IF NOT EXISTS idx_token ON magic_tokens(token)`, (err) => {
        if (err && !err.message.includes('already exists')) console.error('Error creating index:', err);
        console.log('✓ Datenbanktabellen initialisiert');
        resolve();
      });
    });
  });
}

// Database initialisieren beim Start
initializeDatabase();

// ============================================
// EMAIL SETUP (Gmail)
// ============================================

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS // App-Passwort!
  }
});

// Test Gmail Verbindung
transporter.verify((error) => {
  if (error) {
    console.error('❌ Gmail Fehler:', error);
  } else {
    console.log('✓ Gmail verbunden');
  }
});

// ============================================
// HELPER FUNKTIONEN
// ============================================

function generateMagicToken() {
  return uuidv4().slice(0, 12).toUpperCase();
}

function getExpiryTime(hours = 24) {
  const now = new Date();
  now.setHours(now.getHours() + hours);
  return now.toISOString();
}

function getEmojiForPosition(x, y) {
  if (x < 0 && y > 3) return '😠';
  if (x > 0 && y > 3) return '😄';
  if (x < 0 && y < 2) return '😢';
  if (x > 0 && y < 2) return '😌';
  return '😐';
}

// ============================================
// API ENDPOINTS
// ============================================

// 1. STIMMUNG SPEICHERN + MAGIC LINK GENERIEREN
app.post('/api/mood', async (req, res) => {
  const { email, emotion, x, y, emoji } = req.body;

  if (!email || !emotion || x === undefined || y === undefined) {
    return res.status(400).json({ error: 'Fehlende Parameter' });
  }

  try {
    const moodId = uuidv4();
    const token = generateMagicToken();
    const expiresAt = getExpiryTime(24); // 24h gültig

    // 1. Stimmung speichern
    db.run(
      'INSERT INTO moods (id, email, emotion, x, y, emoji) VALUES (?, ?, ?, ?, ?, ?)',
      [moodId, email, emotion, x, y, emoji || '😐'],
      (err) => {
        if (err) console.error('DB Error:', err);
      }
    );

    // 2. User aktualisieren (für Erinnerungen)
    const now = new Date();
    const timeString = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

    db.run(
      `INSERT INTO users (email, lastMoodTime, lastMoodEmoji) 
       VALUES (?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET 
       lastMoodTime=excluded.lastMoodTime,
       lastMoodEmoji=excluded.lastMoodEmoji`,
      [email, timeString, emoji || '😐']
    );

    // 3. Magic Token speichern
    db.run(
      'INSERT INTO magic_tokens (token, email, expiresAt) VALUES (?, ?, ?)',
      [token, email, expiresAt]
    );

    // 4. E-Mail mit Magic Link versenden
    const magicLink = `${process.env.APP_URL || 'https://mood-meter.de'}?token=${token}`;

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: `🎯 Deine Stimmung gespeichert - Link für morgen`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; padding: 20px; text-align: center; border-radius: 8px; }
            .content { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .emotion-box { 
              background: white; 
              border-left: 4px solid #667eea; 
              padding: 15px; 
              margin: 15px 0;
              border-radius: 4px;
            }
            .emoji-large { font-size: 40px; margin: 10px 0; }
            .cta-button { 
              display: inline-block; 
              background: #667eea; 
              color: white; 
              padding: 14px 28px; 
              text-decoration: none; 
              border-radius: 6px; 
              margin: 20px 0;
              font-weight: bold;
            }
            .cta-button:hover { background: #5568d3; }
            .warning { 
              background: #fff3cd; 
              border-left: 4px solid #ffc107;
              padding: 12px;
              border-radius: 4px;
              margin: 15px 0;
              font-size: 13px;
            }
            .footer { 
              text-align: center; 
              margin-top: 30px; 
              font-size: 12px; 
              color: #999;
              border-top: 1px solid #ddd;
              padding-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✓ Deine Stimmung wurde gespeichert!</h1>
            </div>

            <div class="content">
              <p>Hallo,</p>
              
              <div class="emotion-box">
                <strong>Du hast dich heute so gefühlt:</strong>
                <div class="emoji-large">${emoji || '😐'}</div>
                <strong style="font-size: 18px;">${emotion}</strong>
              </div>

              <p><strong>Morgen um ${timeString} Uhr</strong> werden wir dich erneut fragen, wie es dir geht.</p>

              <p>Du kannst aber auch jetzt schon abstimmen:</p>

              <center>
                <a href="${magicLink}" class="cta-button">
                  → Jetzt abstimmen
                </a>
              </center>

              <div class="warning">
                ⏰ <strong>Wichtig:</strong> Dieser Link ist nur <strong>24 Stunden</strong> gültig!
                <br>Nach 24h musst du einen neuen Link anfordern.
              </div>

              <p style="color: #666; font-size: 13px;">
                Oder kopiere diesen Link:
                <br><code style="background: #f0f0f0; padding: 2px 6px; border-radius: 3px;">${magicLink}</code>
              </p>
            </div>

            <div class="footer">
              <p>Mood Meter - Deine tägliche Stimmungserfassung</p>
              <p>Fragen? Antworte auf diese E-Mail oder öffne die App erneut.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    transporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.error('Email Error:', err);
        return res.status(500).json({ error: 'E-Mail konnte nicht versendet werden' });
      }
      res.json({ 
        success: true, 
        message: 'Stimmung gespeichert! Link wurde per E-Mail versendet.',
        token: token // Optional: für Testing
      });
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// 2. MAGIC TOKEN VALIDIEREN + DATEN LADEN
app.get('/api/verify-token/:token', (req, res) => {
  const { token } = req.params;

  db.get(
    'SELECT * FROM magic_tokens WHERE token = ? AND expiresAt > datetime("now")',
    [token],
    (err, row) => {
      if (err || !row) {
        return res.status(401).json({ error: 'Token ungültig oder abgelaufen' });
      }

      // Token als verwendet markieren
      db.run('UPDATE magic_tokens SET usedAt = datetime("now") WHERE token = ?', [token]);

      // Moods des Nutzers laden
      db.all(
        'SELECT emotion, x, y, emoji, createdAt FROM moods WHERE email = ? ORDER BY createdAt DESC LIMIT 30',
        [row.email],
        (err, moods) => {
          if (err) {
            return res.status(500).json({ error: 'Fehler beim Laden' });
          }

          res.json({
            success: true,
            email: row.email,
            moods: moods || [],
            message: `Willkommen zurück! ${moods.length} Einträge gefunden.`
          });
        }
      );
    }
  );
});

// 3. STATISTIKEN ABRUFEN
app.get('/api/stats/:email', (req, res) => {
  const { email } = req.params;

  db.all(
    'SELECT emotion, x, y, emoji FROM moods WHERE email = ? ORDER BY createdAt DESC LIMIT 30',
    [email],
    (err, moods) => {
      if (err || !moods) {
        return res.json({ totalEntries: 0, moods: [] });
      }

      const avgX = moods.reduce((sum, m) => sum + m.x, 0) / moods.length;
      const avgY = moods.reduce((sum, m) => sum + m.y, 0) / moods.length;
      const avgEmoji = getEmojiForPosition(avgX, avgY);

      res.json({
        totalEntries: moods.length,
        averageMood: { x: avgX.toFixed(1), y: avgY.toFixed(1), emoji: avgEmoji },
        moods: moods
      });
    }
  );
});

// 4. NEUEN CODE ANFORDERN (Option: Falls Nutzer neuen Link braucht)
app.post('/api/request-link', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'E-Mail erforderlich' });
  }

  const token = generateMagicToken();
  const expiresAt = getExpiryTime(24);

  db.run(
    'INSERT INTO magic_tokens (token, email, expiresAt) VALUES (?, ?, ?)',
    [token, email, expiresAt],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Fehler beim Erstellen des Links' });
      }

      const magicLink = `${process.env.APP_URL || 'https://mood-meter.de'}?token=${token}`;

      const mailOptions = {
        from: process.env.GMAIL_USER,
        to: email,
        subject: '🔗 Neuer Zugangslink für Mood Meter',
        html: `
          <div style="font-family: Arial; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2>Hier ist dein neuer Zugangslink:</h2>
            <p><a href="${magicLink}" style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              → Zur App
            </a></p>
            <p style="color: #666; font-size: 13px;">
              Link gültig: 24 Stunden<br>
              Oder kopiere: <code style="background: #f0f0f0; padding: 2px 6px;">${magicLink}</code>
            </p>
          </div>
        `
      };

      transporter.sendMail(mailOptions, (err) => {
        if (err) {
          return res.status(500).json({ error: 'E-Mail konnte nicht versendet werden' });
        }
        res.json({ success: true, message: 'Neuer Link wurde per E-Mail versendet' });
      });
    }
  );
});

// ============================================
// CRON JOB: ERINNERUNGEN (täglich zur Nutzer-Zeit)
// ============================================

cron.schedule('* * * * *', async () => {
  // Jede Minute prüfen
  const now = new Date();
  const currentTime = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

  db.all(
    `SELECT DISTINCT email, lastMoodTime FROM users 
     WHERE lastMoodTime = ? AND email IS NOT NULL`,
    [currentTime],
    (err, users) => {
      if (err || !users) return;

      users.forEach(user => {
        // Prüfen ob heute schon Stimmung eingetragen
        const today = new Date().toISOString().split('T')[0];

        db.get(
          `SELECT id FROM moods WHERE email = ? AND date(createdAt) = ?`,
          [user.email, today],
          (err, exists) => {
            // Nur erinnern wenn heute NOCH KEINE Stimmung
            if (!exists) {
              sendReminderEmail(user.email, user.lastMoodTime);
            }
          }
        );
      });
    }
  );
});

async function sendReminderEmail(email, scheduledTime) {
  const token = generateMagicToken();
  const expiresAt = getExpiryTime(24);

  db.run(
    'INSERT INTO magic_tokens (token, email, expiresAt) VALUES (?, ?, ?)',
    [token, email, expiresAt]
  );

  const magicLink = `${process.env.APP_URL || 'https://mood-meter.de'}?token=${token}`;

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: email,
    subject: `🎯 Zeit für deine tägliche Stimmungsmessung!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; padding: 20px; text-align: center; border-radius: 8px; }
          .content { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .cta-button { 
            display: inline-block; 
            background: #667eea; 
            color: white; 
            padding: 14px 28px; 
            text-decoration: none; 
            border-radius: 6px; 
            margin: 20px 0;
            font-weight: bold;
          }
          .warning { 
            background: #fff3cd; 
            border-left: 4px solid #ffc107;
            padding: 12px;
            border-radius: 4px;
            margin: 15px 0;
            font-size: 13px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎯 Wie fühlst du dich gerade?</h1>
          </div>

          <div class="content">
            <p>Hallo,</p>
            <p>Es ist ${scheduledTime} Uhr - Zeit für deine tägliche Stimmungsmessung!</p>
            <p>Nimm dir 30 Sekunden Zeit und lass uns wissen, wie es dir geht.</p>

            <center>
              <a href="${magicLink}" class="cta-button">
                → Jetzt abstimmen
              </a>
            </center>

            <div class="warning">
              ⏰ <strong>Link gültig: 24 Stunden</strong>
              <br>Nach 24h kannst du einen neuen Link anfordern.
            </div>
          </div>

          <div style="text-align: center; color: #999; font-size: 12px; margin-top: 30px;">
            <p>Mood Meter - Tracking deiner Emotionen</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  transporter.sendMail(mailOptions, (err) => {
    if (err) {
      console.error(`Reminder Email Error für ${email}:`, err);
    } else {
      console.log(`✓ Erinnerungs-Email an ${email} versendet um ${scheduledTime}`);
    }
  });
}

// ============================================
// SERVER STARTEN
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
  ============================================
  🎯 Mood Meter Backend läuft!
  ============================================
  Port: ${PORT}
  E-Mail: ${process.env.GMAIL_USER}
  Datenbank: SQLite (mood.db)
  
  Erinnerungen: AKTIV (täglich zur Nutzer-Zeit)
  Link-Gültigkeit: 24 Stunden
  ============================================
  `);
});

process.on('SIGINT', () => {
  db.close();
  process.exit(0);
});
