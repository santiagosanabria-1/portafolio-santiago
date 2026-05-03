# Santiago Sanabria — Portafolio Full Stack

Portafolio profesional con backend funcional, 3 proyectos reales y panel de administración.

## Características

- **Frontend moderno**: Animaciones avanzadas, cursor personalizado, scroll reveal, efectos visuales
- **Backend con Node.js/Express**: API REST para proyectos y formulario de contacto
- **Email real**: Integración con Resend para notificación de nuevos leads
- **Panel Admin**: Gestión de leads con cambio de estado (new/contacted/closed)
- **Proyectos reales**: 3 casos completos (E-commerce, SaaS, Reservas) con detalles técnicos
- **Listo para deploy**: Configuración para Vercel y Render incluida

## Instalación

```bash
cd portafolio-new
npm install
```

## Configuración

1. Crea una cuenta en [Resend](https://resend.com) y obtén tu API key
2. Copia `.env.example` como `.env` y completa los valores:

```bash
cp .env.example .env
```

Edita `.env`:
```
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
NOTIFY_EMAIL=tu-email@gmail.com
ADMIN_USER=admin
ADMIN_PASS=tu-contraseña-segura
```

## Ejecución

```bash
npm start
```

Abre: `http://localhost:3000`

- Portafolio: `http://localhost:3000`
- Panel Admin: `http://localhost:3000/admin` (usuario: admin, contraseña: según .env)

## Estructura

```
portafolio-new/
├── index.html              # Portafolio principal
├── styles.css              # Estilos con animaciones
├── script.js               # Lógica frontend
├── server.js               # Backend Express
├── admin.html              # Panel de administración
├── data/
│   ├── projects.json      # Datos de proyectos
│   └── contact-submissions.json  # Leads guardados
├── package.json
├── vercel.json            # Config Vercel
├── render.yaml            # Config Render
└── .env.example          # Variables de entorno
```

## Deploy

### Vercel
```bash
npm i -g vercel
vercel --prod
```

### Render
1. Sube el código a GitHub
2. Conecta el repo en [Render](https://render.com)
3. Usa `render.yaml` para configuración automática
4. Agrega las variables de entorno en el dashboard de Render

## Proyectos incluidos

1. **Northstar Commerce Suite** — E-commerce B2C completo
2. **PulseOps Analytics Cloud** — SaaS de inteligencia operacional
3. **FlowBook Booking Engine** — Sistema de reservas premium

## Tecnologías

- Frontend: HTML5, CSS3, JavaScript (ES6+)
- Backend: Node.js, Express
- Email: Resend API
- Deploy: Vercel / Render
