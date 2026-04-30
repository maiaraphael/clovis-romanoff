require('dotenv').config();

const express    = require('express');
const path       = require('path');
const nodemailer = require('nodemailer');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Body parser ───────────────────────────────────────────────
app.use(express.json({ limit: '50kb' }));

// ── Segurança: cabeçalhos básicos ──────────────────────────────────
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ── API: Formulário de contato ───────────────────────────────────
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, projectType, budget, message } = req.body;

    // Validação básica
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }
    if (name.length > 100 || email.length > 150 || message.length > 2000) {
      return res.status(400).json({ error: 'Dados excedem o tamanho permitido.' });
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) {
      return res.status(400).json({ error: 'Email inválido.' });
    }

    // Só envia se SMTP estiver configurado
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('[Contato] SMTP não configurado. Dados recebidos:', { name, email, projectType });
      return res.json({ ok: true, dev: true });
    }

    const transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
      port:   parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from:    `"Site CR Arquitetura" <${process.env.SMTP_USER}>`,
      to:      process.env.CONTACT_TO || process.env.SMTP_USER,
      replyTo: email,
      subject: `[Novo contato] ${name} — ${projectType || 'Sem categoria'}`,
      text: [
        `Nome: ${name}`,
        `Email: ${email}`,
        `Tipo de projeto: ${projectType || '—'}`,
        `Orçamento: ${budget || '—'}`,
        ``,
        `Mensagem:`,
        message,
      ].join('\n'),
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error('[Contato] Erro ao enviar email:', err.message);
    return res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
});

// ── Servir arquivos estáticos ──────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1d',
  etag:   true,
}));

// ── SPA fallback ───────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n  ╔══════════════════════════════════════╗`);
  console.log(`  ║  Clovis Romanoff Arquitetura         ║`);
  console.log(`  ║  http://localhost:${PORT}               ║`);
  console.log(`  ╚══════════════════════════════════════╝\n`);
});
