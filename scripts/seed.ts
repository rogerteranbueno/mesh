/**
 * Mesh — Seed Script
 *
 * Usage:
 *   npx tsx scripts/seed.ts
 *
 * Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing env vars. Make sure .env.local has:');
  console.error('   NEXT_PUBLIC_SUPABASE_URL');
  console.error('   SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

function dicebearUrl(username: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(username)}`;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const TEST_USERS = [
  {
    email: 'alex@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'alex_gaming',
      display_name: 'Alex',
      bio: 'Gamer, builder, smoke-curious. Building in public since 2022.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['gaming', 'startups', 'cannabis-culture', 'musica'],
    intentions: {
      gaming: ['play', 'friends'],
      startups: ['build', 'learn'],
      'cannabis-culture': ['learn', 'attend'],
      musica: ['attend', 'friends'],
    },
  },
  {
    email: 'sam@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'sam_bbq',
      display_name: 'Sam',
      bio: 'Master parrillero. Coffee nerd. Running trails on weekends.',
      location_city: 'Guadalajara',
      location_country: 'MX',
    },
    interests: ['bbq-food', 'cocina-recetas', 'cerveza-cocteles', 'fitness'],
    intentions: {
      'bbq-food': ['host', 'friends'],
      'cocina-recetas': ['teach', 'host'],
      'cerveza-cocteles': ['attend', 'friends'],
      fitness: ['friends', 'attend'],
    },
  },
  {
    email: 'jordan@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'jordan_mind',
      display_name: 'Jordan',
      bio: 'Exploring consciousness, one meditation at a time. Photographer.',
      location_city: 'Oaxaca',
      location_country: 'MX',
    },
    interests: ['autodescubrimiento', 'yoga-meditacion', 'salud-mental', 'fotografia'],
    intentions: {
      autodescubrimiento: ['learn', 'friends'],
      'yoga-meditacion': ['learn', 'teach'],
      'salud-mental': ['friends', 'learn'],
      fotografia: ['play', 'friends'],
    },
  },
  {
    email: 'casey@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'casey_creates',
      display_name: 'Casey',
      bio: 'Queer artist, activist, and podcast host. Making space for everyone.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['lgbtq', 'arte-creatividad', 'podcasting', 'politica-activismo'],
    intentions: {
      lgbtq: ['friends', 'attend'],
      'arte-creatividad': ['build', 'teach'],
      podcasting: ['build'],
      'politica-activismo': ['attend', 'friends'],
    },
  },
  {
    email: 'morgan@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'morgan_builds',
      display_name: 'Morgan',
      bio: 'AI Engineer. Running ultras. Reading Stoics. Building what matters.',
      location_city: 'Monterrey',
      location_country: 'MX',
    },
    interests: ['tech-ai', 'startups', 'running-ciclismo', 'filosofia'],
    intentions: {
      'tech-ai': ['build', 'teach'],
      startups: ['build', 'learn'],
      'running-ciclismo': ['friends', 'attend'],
      filosofia: ['friends', 'learn'],
    },
  },
  // 10 new users
  {
    email: 'luna@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'luna_vibes',
      display_name: 'Luna',
      bio: 'Yoga instructor y viajera empedernida. Buscando conexiones auténticas.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['yoga-meditacion', 'fotografia', 'viajes', 'naturaleza-hiking'],
    intentions: {
      'yoga-meditacion': ['teach', 'friends'],
      fotografia: ['build', 'attend'],
      viajes: ['friends', 'attend'],
      'naturaleza-hiking': ['friends', 'attend'],
    },
  },
  {
    email: 'javi@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'javi_dev',
      display_name: 'Javier',
      bio: 'Full stack dev, AI enthusiast y gamer de fin de semana. Construyendo el futuro.',
      location_city: 'Monterrey',
      location_country: 'MX',
    },
    interests: ['tech-ai', 'gaming', 'startups'],
    intentions: {
      'tech-ai': ['build', 'learn'],
      gaming: ['play', 'friends'],
      startups: ['build'],
    },
  },
  {
    email: 'sofi@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'sofi_arte',
      display_name: 'Sofía',
      bio: 'Diseñadora y fotógrafa. Cuento historias con imágenes. Siempre buscando colabs.',
      location_city: 'Guadalajara',
      location_country: 'MX',
    },
    interests: ['arte-creatividad', 'fotografia', 'musica', 'podcasting'],
    intentions: {
      'arte-creatividad': ['build', 'teach'],
      fotografia: ['build', 'attend'],
      musica: ['attend', 'friends'],
      podcasting: ['build'],
    },
  },
  {
    email: 'rene@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'rene_chef',
      display_name: 'René',
      bio: 'Chef aficionado, parrillero de corazón y amante de la cerveza artesanal.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['bbq-food', 'cocina-recetas', 'cerveza-cocteles', 'viajes'],
    intentions: {
      'bbq-food': ['host', 'teach', 'friends'],
      'cocina-recetas': ['host', 'teach'],
      'cerveza-cocteles': ['attend', 'friends'],
      viajes: ['friends'],
    },
  },
  {
    email: 'camila@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'camila_run',
      display_name: 'Camila',
      bio: 'Runner de maratones y yogui. La constancia es mi superpoder.',
      location_city: 'Monterrey',
      location_country: 'MX',
    },
    interests: ['running-ciclismo', 'fitness', 'yoga-meditacion', 'naturaleza-hiking'],
    intentions: {
      'running-ciclismo': ['friends', 'attend'],
      fitness: ['friends', 'teach'],
      'yoga-meditacion': ['learn'],
      'naturaleza-hiking': ['friends', 'attend'],
    },
  },
  {
    email: 'pablo@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'pablo_beats',
      display_name: 'Pablo',
      bio: 'Productor musical, podcaster y entrepreneur. La creatividad no descansa.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['musica', 'podcasting', 'startups'],
    intentions: {
      musica: ['build', 'host'],
      podcasting: ['build', 'teach'],
      startups: ['build', 'learn'],
    },
  },
  {
    email: 'andrea@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'andrea_psy',
      display_name: 'Andrea',
      bio: 'Psicóloga en formación. Salud mental sin estigma. Yoga y libros como terapia.',
      location_city: 'Oaxaca',
      location_country: 'MX',
    },
    interests: ['salud-mental', 'autodescubrimiento', 'yoga-meditacion', 'lectura'],
    intentions: {
      'salud-mental': ['learn', 'friends'],
      autodescubrimiento: ['learn', 'friends'],
      'yoga-meditacion': ['learn'],
      lectura: ['friends', 'attend'],
    },
  },
  {
    email: 'max@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'max_queer',
      display_name: 'Max',
      bio: 'Artista queer, activista y amante de la música. Haciendo espacio para todes.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['lgbtq', 'arte-creatividad', 'musica', 'politica-activismo'],
    intentions: {
      lgbtq: ['friends', 'attend'],
      'arte-creatividad': ['build', 'teach'],
      musica: ['attend', 'friends'],
      'politica-activismo': ['attend', 'friends'],
    },
  },
  {
    email: 'diego_weed@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'diego_weed',
      display_name: 'Diego',
      bio: 'Cultura cannabis, música y emprendimiento. Conectando consciencia y creatividad.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['cannabis-culture', 'musica', 'startups'],
    intentions: {
      'cannabis-culture': ['attend', 'learn', 'friends'],
      musica: ['attend', 'friends'],
      startups: ['build'],
    },
  },
  {
    email: 'vale@mesh.test',
    password: 'mesh_test_2025',
    profile: {
      username: 'vale_books',
      display_name: 'Valentina',
      bio: 'Lectora voraz, amante de la filosofía y el cine de autor. Idiomas y conversaciones profundas.',
      location_city: 'CDMX',
      location_country: 'MX',
    },
    interests: ['lectura', 'filosofia', 'cine-series', 'idiomas'],
    intentions: {
      lectura: ['friends', 'attend'],
      filosofia: ['friends', 'learn'],
      'cine-series': ['attend', 'friends'],
      idiomas: ['learn', 'teach'],
    },
  },
];

const MISSIONS_SEED = [
  {
    title: 'BBQ Sunday en Polanco — Brisket challenge',
    description: 'Ronda de brisket con 5 parrilleros. Traes tu corte, nosotros ponemos el fuego y las cervezas. Sin reglas, solo buen humo.',
    interest_slug: 'bbq-food',
    location: 'Polanco, CDMX',
    date_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 8,
    is_public: true,
    status: 'open' as const,
  },
  {
    title: 'Fortnite Squad sin toxicidad — Noche del jueves',
    description: '4 randoms, 0 gritos, 100% buena vibra. Juntamos squad para ranked. Mic obligatorio, toxicidad = kick.',
    interest_slug: 'gaming',
    location: 'Online',
    date_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 4,
    is_public: true,
    status: 'open' as const,
  },
  {
    title: 'Cannabis Social Club — Cata educativa legal CDMX',
    description: 'Evento educativo de cannabis: variedades, terpenos, maridajes y cultura. Espacio seguro, legal y consciente. 18+',
    interest_slug: 'cannabis-culture',
    location: 'Roma Norte, CDMX',
    date_time: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 12,
    is_public: false,
    status: 'open' as const,
  },
  {
    title: 'Founders After Work — Weekly check-in',
    description: 'Check-in semanal para founders. 30 min de updates, 30 min de networking. Bring your deck or your reality.',
    interest_slug: 'startups',
    location: 'Hybrid — Zoom + WeWork Roma',
    date_time: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 15,
    is_public: true,
    status: 'open' as const,
  },
  {
    title: 'Círculo de lectura — Filosofía estoica',
    description: 'Terminamos "Meditaciones" de Marco Aurelio. Traes tus notas, yo pongo el vino y el debate.',
    interest_slug: 'filosofia',
    location: 'Condesa, CDMX',
    date_time: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 6,
    is_public: true,
    status: 'open' as const,
  },
  {
    title: 'Running Club MTY — Domingo 5K',
    description: 'Corríamos 5K juntos antes del brunch. Ritmo inclusivo. Todos los niveles. Post-run tacos obligatorios.',
    interest_slug: 'running-ciclismo',
    location: 'Parque Fundidora, Monterrey',
    date_time: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 20,
    is_public: true,
    status: 'open' as const,
  },
  {
    title: 'AI Demo Day CDMX — Show us what you built',
    description: 'Demos de 5 min de proyectos con IA. Builders compartiendo lo que construyeron en el mes.',
    interest_slug: 'tech-ai',
    location: 'HUB CDMX, Roma Norte',
    date_time: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString(),
    max_participants: 30,
    is_public: true,
    status: 'open' as const,
  },
];

const CREWS_SEED = [
  {
    name: 'CDMX BBQ Crew',
    description: 'La comunidad de BBQ más seria de CDMX. Cook-offs mensuales, técnicas y recetas. Todo el mundo bienvenido.',
    interest_slug: 'bbq-food',
    max_members: 100,
    is_private: false,
    tags: ['bbq', 'cdmx', 'parrilla', 'cook-off'],
  },
  {
    name: 'No Toxic Gaming MX',
    description: 'Gaming sin toxicidad. Respeto, comunicación y buen ambiente. Todos los géneros y plataformas.',
    interest_slug: 'gaming',
    max_members: 200,
    is_private: false,
    tags: ['gaming', 'no-toxicidad', 'comunidad', 'mx'],
  },
  {
    name: 'Founders After Work',
    description: 'Founders y builders en etapa temprana. Networking, accountability y conexiones reales. CDMX + Remote.',
    interest_slug: 'startups',
    max_members: 150,
    is_private: false,
    tags: ['founders', 'startup', 'networking', 'early-stage'],
  },
  {
    name: 'Cannabis Culture CDMX',
    description: 'Comunidad educativa de cultura cannabis. Eventos legales, catas, charlas. Espacio seguro y consciente. 18+',
    interest_slug: 'cannabis-culture',
    max_members: 80,
    is_private: true,
    tags: ['cannabis', 'cultura', 'educacion', 'cdmx'],
  },
  {
    name: 'Running Club MTY',
    description: 'Corríamos juntos en Monterrey. Sábados y domingos. Todos los niveles. Post-run siempre incluido.',
    interest_slug: 'running-ciclismo',
    max_members: 60,
    is_private: false,
    tags: ['running', 'mty', 'sport', 'comunidad'],
  },
  {
    name: 'AI Builders LATAM',
    description: 'Construimos con IA, compartimos aprendizajes y hacemos demos cada dos semanas. Todos los stacks bienvenidos.',
    interest_slug: 'tech-ai',
    max_members: 300,
    is_private: false,
    tags: ['ai', 'llm', 'builders', 'demos'],
  },
];

const SUGGESTIONS_SEED = [
  {
    type: 'feature' as const,
    title: 'Modo grupo para salir en crew',
    description: 'Poder hacer match en grupo. Que tu crew entera pueda conectar con otra crew que comparte intereses.',
    use_case: 'Para organizar salidas entre grupos de amigos que se conocieron en Mesh.',
    votes_count: 234,
    status: 'approved' as const,
    admin_notes: null,
    roadmap_priority: 1,
    is_anonymous: false,
  },
  {
    type: 'interest' as const,
    title: 'Categoría: Skateboarding',
    description: 'Para conectar con skaters locales y organizar sesiones en skateparks.',
    use_case: 'Encontrar gente con quien skatar en mi ciudad sin ser toxico.',
    votes_count: 189,
    status: 'approved' as const,
    admin_notes: null,
    roadmap_priority: 2,
    is_anonymous: false,
  },
  {
    type: 'feature' as const,
    title: 'Verificación de perfil con video',
    description: 'Un video corto de 10 segundos que verifique que el perfil es una persona real.',
    use_case: 'Más confianza al conectar con extraños.',
    votes_count: 156,
    status: 'reviewing' as const,
    admin_notes: 'Estamos evaluando integración con servicios de KYC. ETA Q3.',
    roadmap_priority: 2,
    is_anonymous: false,
  },
  {
    type: 'interest' as const,
    title: 'Categoría: Intercambio de idiomas',
    description: 'Intercambio entre nativos de diferentes idiomas.',
    use_case: 'Practicar inglés con un nativo mientras le enseño español.',
    votes_count: 312,
    status: 'launched' as const,
    admin_notes: '✅ Disponible como "Idiomas" en la app',
    roadmap_priority: null,
    is_anonymous: false,
  },
  {
    type: 'interest' as const,
    title: 'Categoría: Tarot y esoterismo',
    description: 'Para conectar con personas interesadas en tarot, cartas, lectura de energías.',
    use_case: null,
    votes_count: 45,
    status: 'pending' as const,
    admin_notes: null,
    roadmap_priority: null,
    is_anonymous: false,
  },
  {
    type: 'feature' as const,
    title: 'Eventos presenciales organizados por Mesh',
    description: 'Que Mesh organice meetups oficiales por ciudad y categoría.',
    use_case: 'Un gaming night o BBQ competition con toda la comunidad local.',
    votes_count: 428,
    status: 'approved' as const,
    admin_notes: 'Piloto en CDMX Q2 2025. ¡Pronto más detalles!',
    roadmap_priority: 3,
    is_anonymous: false,
  },
  {
    type: 'feature' as const,
    title: 'Modo romántico opcional',
    description: 'Un toggle para habilitar conexiones románticas, tipo "dating mode" opt-in.',
    use_case: 'Quiero conocer a alguien especial que comparta mis mismos intereses.',
    votes_count: 341,
    status: 'reviewing' as const,
    admin_notes: 'Evaluando implicaciones de seguridad y moderación.',
    roadmap_priority: 2,
    is_anonymous: false,
  },
  {
    type: 'feature' as const,
    title: 'Notificaciones de misiones cercanas',
    description: 'Alertas cuando hay una misión cerca de tu ubicación que coincide con tus intereses.',
    use_case: 'No quiero perderme un BBQ en mi zona.',
    votes_count: 178,
    status: 'approved' as const,
    admin_notes: null,
    roadmap_priority: 1,
    is_anonymous: false,
  },
  {
    type: 'improvement' as const,
    title: 'Perfil más detallado con videos cortos',
    description: 'Poder agregar un video corto de 15s al perfil, como un reel de quién eres.',
    use_case: null,
    votes_count: 203,
    status: 'wontdo' as const,
    admin_notes: 'En evaluación para v2. La identidad visual de Mesh es de fotos por ahora.',
    roadmap_priority: null,
    is_anonymous: false,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function getInterestIdBySlug(slug: string): Promise<string | null> {
  const { data } = await supabase
    .from('interests')
    .select('id')
    .eq('slug', slug)
    .single();
  return data?.id || null;
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Main seed ────────────────────────────────────────────────────────────────

async function seed() {
  console.log('🌱 Starting Mesh seed...\n');

  // 1. Create test users
  const createdUsers: { userId: string; email: string; profile: typeof TEST_USERS[0]['profile'] }[] = [];

  for (const user of TEST_USERS) {
    console.log(`👤 Creating user: ${user.email}`);

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes('already been registered')) {
        console.log(`   ⚠️  User already exists, fetching existing`);
        const { data: existingUsers } = await supabase.auth.admin.listUsers();
        const existingUser = existingUsers?.users?.find((u) => u.email === user.email);
        if (existingUser) {
          createdUsers.push({ userId: existingUser.id, email: user.email, profile: user.profile });
        }
        continue;
      }
      console.error(`   ❌ Auth error:`, authError.message);
      continue;
    }

    const userId = authData.user?.id;
    if (!userId) continue;

    await delay(500);

    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        username: user.profile.username,
        display_name: user.profile.display_name,
        bio: user.profile.bio,
        location_city: user.profile.location_city,
        location_country: user.profile.location_country,
        age_verified: true,
        avatar_url: dicebearUrl(user.profile.username),
      })
      .eq('id', userId);

    if (profileError) {
      console.error(`   ❌ Profile error:`, profileError.message);
    } else {
      console.log(`   ✅ Profile: @${user.profile.username}`);
    }

    // Add interests
    for (const slug of user.interests) {
      const interestId = await getInterestIdBySlug(slug);
      if (!interestId) {
        console.log(`   ⚠️  Interest not found: ${slug}`);
        continue;
      }

      const intentions = user.intentions[slug as keyof typeof user.intentions] || [];

      const { error: interestError } = await supabase.from('user_interests').upsert({
        user_id: userId,
        interest_id: interestId,
        intention: intentions,
        intensity: 'casual',
      });

      if (interestError && !interestError.message.includes('duplicate')) {
        console.error(`   ❌ Interest error (${slug}):`, interestError.message);
      }
    }

    console.log(`   ✅ Interests: ${user.interests.join(', ')}`);
    createdUsers.push({ userId, email: user.email, profile: user.profile });
  }

  // 2. Create missions
  console.log('\n📍 Creating missions...');

  if (createdUsers.length > 0) {
    for (let i = 0; i < MISSIONS_SEED.length; i++) {
      const mission = MISSIONS_SEED[i];
      const creator = createdUsers[i % createdUsers.length];

      const interestId = await getInterestIdBySlug(mission.interest_slug);
      if (!interestId) {
        console.log(`   ⚠️  Interest not found for mission: ${mission.title}`);
        continue;
      }

      const { error } = await supabase.from('missions').insert({
        creator_id: creator.userId,
        title: mission.title,
        description: mission.description,
        interest_id: interestId,
        location: mission.location,
        date_time: mission.date_time,
        max_participants: mission.max_participants,
        is_public: mission.is_public,
        status: mission.status,
      });

      if (error) {
        console.error(`   ❌ Mission error:`, error.message);
      } else {
        console.log(`   ✅ Mission: "${mission.title}"`);
      }
    }
  }

  // 3. Create crews
  console.log('\n👥 Creating crews...');

  if (createdUsers.length > 0) {
    for (let i = 0; i < CREWS_SEED.length; i++) {
      const crew = CREWS_SEED[i];
      const creator = createdUsers[i % createdUsers.length];

      const interestId = await getInterestIdBySlug(crew.interest_slug);
      if (!interestId) {
        console.log(`   ⚠️  Interest not found for crew: ${crew.name}`);
        continue;
      }

      const { data: createdCrew, error } = await supabase.from('crews').insert({
        name: crew.name,
        description: crew.description,
        interest_id: interestId,
        creator_id: creator.userId,
        max_members: crew.max_members,
        is_private: crew.is_private,
        tags: crew.tags,
      }).select().single();

      if (error) {
        console.error(`   ❌ Crew error:`, error.message);
      } else {
        console.log(`   ✅ Crew: "${crew.name}"`);
        // Add creator as member
        if (createdCrew) {
          await supabase.from('crew_members').upsert({
            crew_id: createdCrew.id,
            user_id: creator.userId,
            role: 'admin',
          });
        }
      }
    }
  }

  // 4. Create matches with richer conversations
  console.log('\n💜 Creating test matches...');

  if (createdUsers.length >= 2) {
    const pairs = [
      [0, 1], [0, 2], [1, 3], [2, 4], [0, 5], [3, 6], [4, 7],
    ];

    const CONVERSATIONS = [
      [
        { fromIdx: 0, text: '¡Wow, otro fan del BBQ! 🔥 ¿Cuál es tu corte favorito?' },
        { fromIdx: 1, text: 'Brisket sin duda, pero un buen short rib nunca falla. ¿Y tú?' },
        { fromIdx: 0, text: 'Haha también brisket! Este domingo hago uno en Coyoacán, ¿te apuntas?' },
        { fromIdx: 1, text: 'Me encantaría! ¿A qué hora y dónde exactamente?' },
        { fromIdx: 0, text: 'A la 1pm en Viveros. Te mando ubicación por aquí.' },
        { fromIdx: 1, text: '¡Perfecto! Llevo la salsa negra que hice la semana pasada.' },
      ],
      [
        { fromIdx: 0, text: 'Hola! Vi que también estás en el mundo de AI + startups 🤖🚀' },
        { fromIdx: 1, text: '¡Sí! Estoy construyendo algo con LLMs. ¿En qué andas tú?' },
        { fromIdx: 0, text: 'EdTech con tutores de IA. Creo que nuestros proyectos podrían complementarse...' },
        { fromIdx: 1, text: '¡Muy interesante! ¿Hacemos una call esta semana?' },
        { fromIdx: 0, text: 'Claro, ¿el jueves a las 5pm te viene bien?' },
        { fromIdx: 1, text: 'Perfecto, te mando el link.' },
      ],
      [
        { fromIdx: 0, text: 'Oye, vi que haces fotografía 📸 ¿Street o estudio?' },
        { fromIdx: 1, text: 'Street principalmente! Amo capturar momentos espontáneos. ¿Y tú?' },
        { fromIdx: 0, text: 'Yo hago meditación y me encantaría documentarla. ¿Colaboramos?' },
        { fromIdx: 1, text: '¡Qué idea tan interesante! Un documental de meditación... me encanta.' },
      ],
      [
        { fromIdx: 0, text: '¡Artista y activista! Justo lo que necesita mi podcast 🎙️' },
        { fromIdx: 1, text: '¡Ja! ¿De qué trata tu podcast?' },
        { fromIdx: 0, text: 'Tecnología, sociedad y el futuro. Me encantaría tener tu perspectiva queer en tech.' },
        { fromIdx: 1, text: 'Cuéntame más, suena muy interesante.' },
        { fromIdx: 0, text: '¿Grabamos un ep la próxima semana?' },
      ],
    ];

    for (let p = 0; p < pairs.length; p++) {
      const [idx1, idx2] = pairs[p];
      if (!createdUsers[idx1] || !createdUsers[idx2]) continue;

      const user1 = createdUsers[idx1];
      const user2 = createdUsers[idx2];

      const user1Interests = TEST_USERS[idx1].interests;
      const user2Interests = TEST_USERS[idx2].interests;
      const sharedSlug = user1Interests.find((s) => user2Interests.includes(s));
      const interestId = sharedSlug ? await getInterestIdBySlug(sharedSlug) : null;

      await supabase.from('swipes').upsert({
        swiper_id: user1.userId,
        target_id: user2.userId,
        direction: 'like',
        interest_context: interestId,
      });

      await supabase.from('swipes').upsert({
        swiper_id: user2.userId,
        target_id: user1.userId,
        direction: 'like',
        interest_context: interestId,
      });

      const { data: match, error: matchError } = await supabase.from('matches').insert({
        user1_id: user1.userId,
        user2_id: user2.userId,
        interest_id: interestId,
      }).select().single();

      if (matchError) {
        console.error(`   ❌ Match error:`, matchError.message);
        continue;
      }

      // Add conversation messages
      if (match) {
        const conversation = CONVERSATIONS[p % CONVERSATIONS.length];
        const users = [user1.userId, user2.userId];

        for (const msg of conversation) {
          await supabase.from('messages').insert({
            match_id: match.id,
            sender_id: users[msg.fromIdx % 2],
            content: msg.text,
          });
          await delay(100);
        }
      }

      console.log(`   ✅ Match + chat: @${user1.profile.username} ↔️ @${user2.profile.username}`);
    }
  }

  // 5. Create suggestions
  console.log('\n💡 Creating suggestions...');

  if (createdUsers.length > 0) {
    for (let i = 0; i < SUGGESTIONS_SEED.length; i++) {
      const s = SUGGESTIONS_SEED[i];
      const user = createdUsers[i % createdUsers.length];

      const { error } = await supabase.from('suggestions').insert({
        user_id: s.is_anonymous ? null : user.userId,
        type: s.type,
        title: s.title,
        description: s.description,
        use_case: s.use_case,
        votes_count: s.votes_count,
        status: s.status,
        admin_notes: s.admin_notes,
        roadmap_priority: s.roadmap_priority,
        is_anonymous: s.is_anonymous,
      });

      if (error) {
        console.error(`   ❌ Suggestion error:`, error.message);
      } else {
        console.log(`   ✅ Suggestion: "${s.title}"`);
      }
    }
  }

  // 6. Summary
  console.log('\n✨ Seed complete!\n');
  console.log('Test accounts:');
  for (const user of TEST_USERS) {
    console.log(`  📧 ${user.email} / ${user.password}`);
  }
  console.log('\n🚀 Run the seed with: bun run seed');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
