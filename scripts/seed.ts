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
import * as fs from 'fs';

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
      fotografia: ['play', 'collaborate'],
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
      'arte-creatividad': ['collaborate', 'teach'],
      podcasting: ['collaborate', 'build'],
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
      'tech-ai': ['build', 'teach', 'collaborate'],
      startups: ['build', 'learn'],
      'running-ciclismo': ['friends', 'attend'],
      filosofia: ['friends', 'learn'],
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
  const createdUsers: { userId: string; email: string; profile: typeof TEST_USERS[0]['profile'] & { username: string } }[] = [];

  for (const user of TEST_USERS) {
    console.log(`👤 Creating user: ${user.email}`);

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes('already been registered')) {
        console.log(`   ⚠️  User already exists, skipping auth creation`);
        // Try to get existing user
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

    // Small delay to let trigger create the profile
    await delay(500);

    // Update profile (trigger created it, now we update details)
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        username: user.profile.username,
        display_name: user.profile.display_name,
        bio: user.profile.bio,
        location_city: user.profile.location_city,
        location_country: user.profile.location_country,
        age_verified: true, // Test users are verified adults
      })
      .eq('id', userId);

    if (profileError) {
      console.error(`   ❌ Profile error:`, profileError.message);
    } else {
      console.log(`   ✅ Profile updated: @${user.profile.username}`);
    }

    // Add interests
    for (const slug of user.interests) {
      const interestId = await getInterestIdBySlug(slug);
      if (!interestId) {
        console.log(`   ⚠️  Interest not found: ${slug}`);
        continue;
      }

      const intentions = user.intentions[slug] || [];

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

    console.log(`   ✅ Interests added: ${user.interests.join(', ')}`);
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

  // 3. Create some matches between test users
  console.log('\n💜 Creating test matches...');

  if (createdUsers.length >= 2) {
    const pairs = [
      [0, 1], [0, 2], [1, 3], [2, 4],
    ];

    for (const [idx1, idx2] of pairs) {
      if (!createdUsers[idx1] || !createdUsers[idx2]) continue;

      const user1 = createdUsers[idx1];
      const user2 = createdUsers[idx2];

      // Get a shared interest
      const user1Interests = TEST_USERS[idx1].interests;
      const user2Interests = TEST_USERS[idx2].interests;
      const sharedSlug = user1Interests.find((s) => user2Interests.includes(s));
      const interestId = sharedSlug ? await getInterestIdBySlug(sharedSlug) : null;

      // Create swipes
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

      // Create match
      const { data: match, error: matchError } = await supabase.from('matches').insert({
        user1_id: user1.userId,
        user2_id: user2.userId,
        interest_id: interestId,
      }).select().single();

      if (matchError) {
        console.error(`   ❌ Match error:`, matchError.message);
        continue;
      }

      // Add a seed message
      if (match) {
        await supabase.from('messages').insert({
          match_id: match.id,
          sender_id: user1.userId,
          content: `Hey! Vi que también estás en ${sharedSlug || 'Mesh'}. ¿Conectamos? 👋`,
        });
      }

      console.log(`   ✅ Match: @${user1.profile.username} ↔️ @${user2.profile.username}`);
    }
  }

  // 4. Summary
  console.log('\n✨ Seed complete!\n');
  console.log('Test accounts:');
  for (const user of TEST_USERS) {
    console.log(`  📧 ${user.email} / ${user.password}`);
  }
  console.log('\n🚀 Deploy to Vercel:');
  console.log('  1. Push to GitHub');
  console.log('  2. Import in Vercel');
  console.log('  3. Add env vars from .env.local');
  console.log('  4. Deploy!\n');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
