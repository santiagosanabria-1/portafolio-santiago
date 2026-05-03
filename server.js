const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const Resend = require('resend');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const CONTACT_FILE = path.join(DATA_DIR, 'contact-submissions.json');
const ADMIN_USERNAME = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASS || 'santiago2026';
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'shagosanabria@gmail.com';

app.use(express.json({ limit: '1mb' }));
app.use(express.static(ROOT));

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, encoded] = authHeader.split(' ');
  if (scheme !== 'Basic') return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = Buffer.from(encoded, 'base64').toString();
    const [user, pass] = decoded.split(':');
    if (user === ADMIN_USERNAME && pass === ADMIN_PASSWORD) return next();
  } catch {}
  res.status(401).json({ error: 'Unauthorized' });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'portfolio-api' });
});

app.get('/api/projects', async (_req, res) => {
  try {
    const raw = await fs.readFile(PROJECTS_FILE, 'utf8');
    res.json(JSON.parse(raw));
  } catch (error) {
    res.status(500).json({ error: 'No se pudo cargar proyectos' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, service, budget, message } = req.body || {};
    if (!name || !email || !service || !budget || !message) {
      return res.status(400).json({ error: 'Completa todos los campos requeridos' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Correo invalido' });
    }

    await fs.mkdir(DATA_DIR, { recursive: true });

    let submissions = [];
    try {
      const current = await fs.readFile(CONTACT_FILE, 'utf8');
      submissions = JSON.parse(current);
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }

    const lead = {
      id: `lead_${Date.now()}`,
      name,
      email,
      service,
      budget: Number(budget || 0),
      message,
      createdAt: new Date().toISOString(),
      source: 'portfolio-web',
      status: 'new'
    };

    submissions.push(lead);
    await fs.writeFile(CONTACT_FILE, JSON.stringify(submissions, null, 2), 'utf8');

    if (resend) {
      try {
        await resend.emails.send({
          from: 'Portfolio <noreply@portfolio.dev>',
          to: [NOTIFY_EMAIL],
          subject: `Nuevo lead: ${name} (${service})`,
          html: `
            <h2>Nuevo mensaje desde tu portfolio</h2>
            <p><strong>Nombre:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Servicio:</strong> ${service}</p>
            <p><strong>Presupuesto:</strong> USD ${budget}</p>
            <p><strong>Mensaje:</strong><br/>${message.replace(/\n/g, '<br/>')}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleString('es-CO')}</p>
          `
        });
      } catch (mailErr) {
        console.error('Error sending email:', mailErr);
      }
    }

    return res.status(201).json({ ok: true, message: 'Mensaje recibido correctamente' });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al guardar el mensaje' });
  }
});

app.get('/api/admin/submissions', requireAuth, async (_req, res) => {
  try {
    const raw = await fs.readFile(CONTACT_FILE, 'utf8');
    const submissions = JSON.parse(raw);
    res.json(Array.isArray(submissions) ? submissions : []);
  } catch {
    res.json([]);
  }
});

app.patch('/api/admin/submissions/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    let submissions = [];
    try {
      const current = await fs.readFile(CONTACT_FILE, 'utf8');
      submissions = JSON.parse(current);
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }
    const lead = submissions.find(l => l.id === id);
    if (!lead) return res.status(404).json({ error: 'Lead no encontrado' });
    if (status) lead.status = status;
    await fs.writeFile(CONTACT_FILE, JSON.stringify(submissions, null, 2), 'utf8');
    res.json({ ok: true, lead });
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando lead' });
  }
});

app.get('/admin', (_req, res) => {
  res.sendFile(path.join(ROOT, 'admin.html'));
});

// Export for Vercel (serverless)
// This file is imported by api/index.js
module.exports = app;

// Only listen if running locally (not in Vercel)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Portfolio running on http://localhost:${PORT}`);
    console.log(`Admin panel: http://localhost:${PORT}/admin`);
    console.log(`Email configured: ${!!resend}`);
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'portfolio-api' });
});

app.get('/api/projects', async (_req, res) => {
  try {
    const raw = await fs.readFile(PROJECTS_FILE, 'utf8');
    res.json(JSON.parse(raw));
  } catch (error) {
    res.status(500).json({ error: 'No se pudo cargar proyectos' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, service, budget, message } = req.body || {};
    if (!name || !email || !service || !budget || !message) {
      return res.status(400).json({ error: 'Completa todos los campos requeridos' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Correo invalido' });
    }

    await fs.mkdir(DATA_DIR, { recursive: true });

    let submissions = [];
    try {
      const current = await fs.readFile(CONTACT_FILE, 'utf8');
      submissions = JSON.parse(current);
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }

    const lead = {
      id: `lead_${Date.now()}`,
      name,
      email,
      service,
      budget: Number(budget || 0),
      message,
      createdAt: new Date().toISOString(),
      source: 'portfolio-web',
      status: 'new'
    };

    submissions.push(lead);
    await fs.writeFile(CONTACT_FILE, JSON.stringify(submissions, null, 2), 'utf8');

    if (resend) {
      try {
        await resend.emails.send({
          from: 'Portfolio <noreply@portfolio.dev>',
          to: [NOTIFY_EMAIL],
          subject: `Nuevo lead: ${name} (${service})`,
          html: `
            <h2>Nuevo mensaje desde tu portfolio</h2>
            <p><strong>Nombre:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Servicio:</strong> ${service}</p>
            <p><strong>Presupuesto:</strong> USD ${budget}</p>
            <p><strong>Mensaje:</strong><br/>${message.replace(/\n/g, '<br/>')}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleString('es-CO')}</p>
          `
        });
      } catch (mailErr) {
        console.error('Error sending email:', mailErr);
      }
    }

    return res.status(201).json({ ok: true, message: 'Mensaje recibido correctamente' });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al guardar el mensaje' });
  }
});

app.get('/api/admin/submissions', requireAuth, async (_req, res) => {
  try {
    const raw = await fs.readFile(CONTACT_FILE, 'utf8');
    const submissions = JSON.parse(raw);
    res.json(Array.isArray(submissions) ? submissions : []);
  } catch {
    res.json([]);
  }
});

app.patch('/api/admin/submissions/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    let submissions = [];
    try {
      const current = await fs.readFile(CONTACT_FILE, 'utf8');
      submissions = JSON.parse(current);
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }
    const lead = submissions.find(l => l.id === id);
    if (!lead) return res.status(404).json({ error: 'Lead no encontrado' });
    if (status) lead.status = status;
    await fs.writeFile(CONTACT_FILE, JSON.stringify(submissions, null, 2), 'utf8');
    res.json({ ok: true, lead });
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando lead' });
  }
});

app.get('/admin', (_req, res) => {
  res.sendFile(path.join(ROOT, 'admin.html'));
});

// Export for Vercel serverless
if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(PORT, () => {
    console.log(`Portfolio running on http://localhost:${PORT}`);
    console.log(`Admin panel: http://localhost:${PORT}/admin`);
    console.log(`Email configured: ${!!resend}`);
  });
}

app.get('/api/projects', async (_req, res) => {
  try {
    const raw = await fs.readFile(PROJECTS_FILE, 'utf8');
    res.json(JSON.parse(raw));
  } catch (error) {
    res.status(500).json({ error: 'No se pudo cargar proyectos' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, service, budget, message } = req.body || {};
    if (!name || !email || !service || !budget || !message) {
      return res.status(400).json({ error: 'Completa todos los campos requeridos' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Correo invalido' });
    }

    await fs.mkdir(DATA_DIR, { recursive: true });

    let submissions = [];
    try {
      const current = await fs.readFile(CONTACT_FILE, 'utf8');
      submissions = JSON.parse(current);
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }

    const lead = {
      id: `lead_${Date.now()}`,
      name,
      email,
      service,
      budget: Number(budget || 0),
      message,
      createdAt: new Date().toISOString(),
      source: 'portfolio-web',
      status: 'new'
    };

    submissions.push(lead);
    await fs.writeFile(CONTACT_FILE, JSON.stringify(submissions, null, 2), 'utf8');

    if (resend) {
      try {
        await resend.emails.send({
          from: 'Portfolio <noreply@portfolio.dev>',
          to: [NOTIFY_EMAIL],
          subject: `Nuevo lead: ${name} (${service})`,
          html: `
            <h2>Nuevo mensaje desde tu portafolio</h2>
            <p><strong>Nombre:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Servicio:</strong> ${service}</p>
            <p><strong>Presupuesto:</strong> USD ${budget}</p>
            <p><strong>Mensaje:</strong><br/>${message.replace(/\n/g, '<br/>')}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleString('es-CO')}</p>
          `
        });
      } catch (mailErr) {
        console.error('Error sending email:', mailErr);
      }
    }

    return res.status(201).json({ ok: true, message: 'Mensaje recibido correctamente' });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al guardar el mensaje' });
  }
});

app.get('/api/admin/submissions', requireAuth, async (_req, res) => {
  try {
    const raw = await fs.readFile(CONTACT_FILE, 'utf8');
    const submissions = JSON.parse(raw);
    res.json(Array.isArray(submissions) ? submissions : []);
  } catch {
    res.json([]);
  }
});

app.patch('/api/admin/submissions/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    let submissions = [];
    try {
      const current = await fs.readFile(CONTACT_FILE, 'utf8');
      submissions = JSON.parse(current);
      if (!Array.isArray(submissions)) submissions = [];
    } catch {
      submissions = [];
    }
    const lead = submissions.find(l => l.id === id);
    if (!lead) return res.status(404).json({ error: 'Lead no encontrado' });
    if (status) lead.status = status;
    await fs.writeFile(CONTACT_FILE, JSON.stringify(submissions, null, 2), 'utf8');
    res.json({ ok: true, lead });
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando lead' });
  }
});

app.get('/admin', (_req, res) => {
  res.sendFile(path.join(ROOT, 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Portfolio running on http://localhost:${PORT}`);
  console.log(`Admin panel: http://localhost:${PORT}/admin`);
  console.log(`Email configured: ${!!resend}`);
});
