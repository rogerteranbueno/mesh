# Mesh — Find your people. Do your thing.

Matching app por intereses compartidos. No dating app (aunque tiene modo romántico opcional).

**Stack:** Next.js 14 · TypeScript · Tailwind CSS · Framer Motion · Supabase · Zustand · react-hot-toast

---

## Setup local

### 1. Clonar e instalar

```bash
git clone https://github.com/tu-usuario/mesh.git
cd mesh
bun install   # o npm install
```

### 2. Variables de entorno

```bash
cp .env.local.example .env.local
```

Edita `.env.local` con tus credenciales de Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
```

### 3. Setup Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Ve a **SQL Editor** → New query
3. Copia y pega el contenido de `supabase/schema.sql`
4. Ejecuta (Cmd+Enter)

Esto crea todas las tablas, RLS policies, triggers, storage bucket y datos seed de intereses.

### 4. Seed de datos de prueba

```bash
bun run seed
# o: npx tsx scripts/seed.ts
```

Esto crea 5 usuarios de prueba con perfiles, intereses, matches y misiones.

**Usuarios de prueba:**
| Email | Contraseña | Perfil |
|-------|-----------|--------|
| alex@mesh.test | mesh_test_2025 | Gaming + Emprendimiento + Cannabis |
| sam@mesh.test | mesh_test_2025 | BBQ + Cocina + Cerveza |
| jordan@mesh.test | mesh_test_2025 | Yoga + Autodescubrimiento + Fotografía |
| casey@mesh.test | mesh_test_2025 | LGBTQ+ + Arte + Podcasting |
| morgan@mesh.test | mesh_test_2025 | Tech/AI + Emprendimiento + Filosofía |

### 5. Correr localmente

```bash
bun dev
# Abre: http://localhost:3000
```

---

## Deploy en Vercel

### 1. Push a GitHub

```bash
git add .
git commit -m "feat: Mesh MVP"
git push origin main
```

### 2. Import en Vercel

1. Ve a [vercel.com](https://vercel.com) → New Project
2. Import tu repositorio de GitHub
3. Framework: **Next.js** (auto-detectado)

### 3. Variables de entorno en Vercel

En **Settings → Environment Variables**, agrega:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Tu URL de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Tu anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Tu service role key |

### 4. Deploy

Click **Deploy**. Vercel construirá y desplegará automáticamente.

### 5. Configurar Supabase para producción

En tu proyecto de Supabase:
- **Authentication → URL Configuration**: agrega tu dominio de Vercel en "Redirect URLs"
- Ejemplo: `https://mesh-tu-app.vercel.app/**`

---

## Estructura del proyecto

```
mesh/
├── app/
│   ├── layout.tsx          # Layout raíz con Toaster
│   ├── page.tsx            # Landing page
│   ├── auth/page.tsx       # Login, Registro, Magic Link
│   ├── onboarding/page.tsx # 4 pasos de onboarding
│   ├── discover/page.tsx   # Feed de swipe cards
│   ├── missions/page.tsx   # Misiones/planes públicos
│   ├── crews/page.tsx      # Comunidades por interés
│   ├── matches/page.tsx    # Matches + chat en tiempo real
│   ├── profile/page.tsx    # Mi perfil + Interest Passport
│   ├── suggest/page.tsx    # Sugerir intereses/features
│   ├── roadmap/page.tsx    # Roadmap público kanban
│   └── api/
│       ├── swipe/route.ts       # POST: registrar swipe, detectar match
│       ├── match/route.ts       # GET/DELETE: mis matches
│       └── suggestions/route.ts # GET/POST/PATCH: sugerencias + votos
│
├── components/
│   ├── SwipeCard.tsx       # Card draggable con Framer Motion
│   ├── SwipeDeck.tsx       # Stack de cards + lógica de match
│   ├── MatchModal.tsx      # Modal de celebración al hacer match
│   ├── InterestBadge.tsx   # Badge de interés con color
│   ├── MissionCard.tsx     # Card de misión/plan
│   ├── RoadmapCard.tsx     # Card de roadmap con votación
│   ├── ProfileCard.tsx     # Card de perfil expandible
│   └── BottomNav.tsx       # Navegación inferior
│
├── lib/
│   ├── interests.ts        # Catálogo completo: 34 intereses (20 libres + 14 restringidos)
│   ├── mock-data.ts        # Datos mock para demo sin auth
│   ├── store.ts            # Estado local (localStorage)
│   └── supabase/
│       ├── client.ts       # Browser client (@supabase/ssr)
│       ├── server.ts       # Server client
│       └── middleware.ts   # Session refresh + route protection
│
├── scripts/
│   └── seed.ts             # Seed: 5 usuarios + misiones + matches
│
├── supabase/
│   └── schema.sql          # Schema completo + RLS + triggers + seed de intereses
│
├── types/index.ts          # Types: Interest, UserProfile, Suggestion, Database...
├── middleware.ts            # Next.js middleware (protege rutas privadas)
├── .env.local.example      # Template de variables de entorno
└── README.md
```

---

## Características MVP

### Intereses (34 categorías)
- **20 libres (0+):** Gaming, BBQ, Startups, Música, Fotografía, Fitness, Running, Padel, Viajes, Tech/AI, Idiomas, Cine, Lectura, Arte, Podcasting, Yoga, Hiking, Pets, Cocina, Cerveza
- **14 restringidas (18+):** Cannabis Culture, Autodescubrimiento, LGBTQ+, Bienestar Sexual, Salud Mental, Poliamor, Kink/BDSM Education, Microdosing, Alcohol, Religión/Debates, Política, True Crime, Paranormal, Filosofía

### Páginas
| Ruta | Descripción |
|------|-------------|
| `/` | Landing con hero animado, stats, how it works |
| `/auth` | Login, registro y magic link |
| `/onboarding` | 4 pasos: intereses → intenciones → perfil → avatar |
| `/discover` | Swipe deck con Framer Motion + botones de acción |
| `/missions` | Grid de misiones filtrables + crear misión |
| `/crews` | Comunidades por interés con member count |
| `/matches` | Lista de matches + chat simulado |
| `/profile` | Interest Passport + prompts + badges |
| `/suggest` | Form de sugerencia + mis sugerencias con estado |
| `/roadmap` | Kanban público con votos en tiempo real |

### Supabase features usados
- **Auth:** email/password, magic link, OAuth (Google)
- **Database:** Row Level Security en todas las tablas
- **Realtime:** Subscriptions para messages y votes
- **Storage:** Bucket `avatars` para fotos de perfil
- **Triggers:** Auto-create profile on signup

---

## Roadmap

| Prioridad | Feature |
|-----------|---------|
| 🔥 Ahora | Modo grupo para salir en crew |
| 🔥 Ahora | Notificaciones de misiones cercanas |
| 📅 Próximo | Verificación de perfil con video |
| 📅 Próximo | Modo romántico opcional (opt-in) |
| 💡 Planeado | Eventos presenciales organizados por Mesh |

---

## Tech decisions

- **`@supabase/ssr`** (no el deprecated `auth-helpers-nextjs`)
- **App Router** de Next.js 14 con Server y Client Components
- **Framer Motion** para swipe cards con drag gesture
- **Zustand** para estado global
- **react-hot-toast** para notificaciones
- Sin shadcn/ui para mantener bundle pequeño y control total del diseño

---

## Licencia

MIT
