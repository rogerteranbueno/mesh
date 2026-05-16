-- ═══════════════════════════════════════════════════════════════════════════
-- MESH — Supabase Schema
-- Run this entire file in the Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────────
-- TABLES
-- ─────────────────────────────────────────────────────────────────────────────

-- Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  display_name  TEXT,
  bio           TEXT,
  avatar_url    TEXT,
  birth_date    DATE,
  age_verified  BOOLEAN DEFAULT FALSE,
  location_city TEXT,
  location_country TEXT,
  is_premium    BOOLEAN DEFAULT FALSE,
  reputation_score INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Interests catalog
CREATE TABLE IF NOT EXISTS public.interests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  emoji         TEXT,
  description   TEXT,
  category      TEXT,
  is_restricted BOOLEAN DEFAULT FALSE,
  min_age       INT,
  tags          TEXT[],
  is_active     BOOLEAN DEFAULT TRUE,
  suggestion_id UUID,  -- FK added after suggestions table
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- User ↔ Interest linking table
CREATE TABLE IF NOT EXISTS public.user_interests (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  interest_id UUID REFERENCES public.interests(id) ON DELETE CASCADE,
  intention   TEXT[],   -- ['learn', 'teach', 'meet', 'play', 'collaborate', 'attend', 'date']
  intensity   TEXT,     -- 'curious', 'casual', 'deep', 'pro', 'teacher'
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, interest_id)
);

-- Swipes
CREATE TABLE IF NOT EXISTS public.swipes (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_id        UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_id        UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  direction        TEXT CHECK (direction IN ('like', 'pass', 'super')) NOT NULL,
  interest_context UUID REFERENCES public.interests(id),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(swiper_id, target_id)
);

-- Matches
CREATE TABLE IF NOT EXISTS public.matches (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user2_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  interest_id UUID REFERENCES public.interests(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id   UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id  UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Missions / Plans
CREATE TABLE IF NOT EXISTS public.missions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  description      TEXT,
  interest_id      UUID REFERENCES public.interests(id),
  location         TEXT,
  date_time        TIMESTAMPTZ,
  max_participants INT DEFAULT 10,
  is_public        BOOLEAN DEFAULT TRUE,
  status           TEXT DEFAULT 'open' CHECK (status IN ('open', 'full', 'closed', 'done')),
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Mission participants
CREATE TABLE IF NOT EXISTS public.mission_participants (
  mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (mission_id, user_id)
);

-- Suggestions (community roadmap)
CREATE TABLE IF NOT EXISTS public.suggestions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  type             TEXT NOT NULL CHECK (type IN ('interest', 'feature', 'improvement', 'bug')),
  title            TEXT NOT NULL,
  description      TEXT,
  use_case         TEXT,
  votes_count      INT DEFAULT 0,
  status           TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'approved', 'rejected', 'launched', 'wontdo')),
  admin_notes      TEXT,
  roadmap_priority INT,  -- 1=now, 2=next, 3=later
  is_anonymous     BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Add FK from interests to suggestions (now that suggestions table exists)
ALTER TABLE public.interests
  ADD CONSTRAINT fk_interest_suggestion
  FOREIGN KEY (suggestion_id) REFERENCES public.suggestions(id) ON DELETE SET NULL;

-- Suggestion votes
CREATE TABLE IF NOT EXISTS public.suggestion_votes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  suggestion_id UUID REFERENCES public.suggestions(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(suggestion_id, user_id)
);

-- Crews / Communities
CREATE TABLE IF NOT EXISTS public.crews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  description TEXT,
  interest_id UUID REFERENCES public.interests(id),
  creator_id  UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  avatar_url  TEXT,
  is_private  BOOLEAN DEFAULT FALSE,
  max_members INT DEFAULT 50,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Crew members
CREATE TABLE IF NOT EXISTS public.crew_members (
  crew_id   UUID REFERENCES public.crews(id) ON DELETE CASCADE,
  user_id   UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role      TEXT DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (crew_id, user_id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- STORAGE
-- ─────────────────────────────────────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', TRUE)
ON CONFLICT (id) DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- HELPER FUNCTIONS
-- ─────────────────────────────────────────────────────────────────────────────

-- Increment votes count
CREATE OR REPLACE FUNCTION increment_votes(suggestion_id UUID)
RETURNS VOID AS $$
  UPDATE public.suggestions
  SET votes_count = votes_count + 1
  WHERE id = suggestion_id;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Decrement votes count (min 0)
CREATE OR REPLACE FUNCTION decrement_votes(suggestion_id UUID)
RETURNS VOID AS $$
  UPDATE public.suggestions
  SET votes_count = GREATEST(votes_count - 1, 0)
  WHERE id = suggestion_id;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      LOWER(REPLACE(COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)), ' ', '_'))
    ),
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1))
  );
  RETURN NEW;
EXCEPTION WHEN unique_violation THEN
  -- Handle username collision by appending random suffix
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    LOWER(REPLACE(COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)), ' ', '_'))
      || '_' || FLOOR(RANDOM() * 9000 + 1000)::TEXT,
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: create profile after user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable RLS on all tables
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_interests    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestion_votes  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crews             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crew_members      ENABLE ROW LEVEL SECURITY;

-- ── Profiles ──────────────────────────────────────────────────────────────────
CREATE POLICY "Profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ── Interests ─────────────────────────────────────────────────────────────────
CREATE POLICY "Interests are publicly readable"
  ON public.interests FOR SELECT
  USING (is_active = TRUE);

-- Only admins can insert/update (use service role for seed)

-- ── User interests ────────────────────────────────────────────────────────────
CREATE POLICY "User interests viewable by authenticated users"
  ON public.user_interests FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users manage own interests"
  ON public.user_interests FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Swipes ────────────────────────────────────────────────────────────────────
CREATE POLICY "Users can see their own swipes"
  ON public.swipes FOR SELECT
  TO authenticated
  USING (auth.uid() = swiper_id);

CREATE POLICY "Users can create swipes"
  ON public.swipes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = swiper_id);

-- ── Matches ───────────────────────────────────────────────────────────────────
CREATE POLICY "Users can see their own matches"
  ON public.matches FOR SELECT
  TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "System can create matches"
  ON public.matches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can delete their own matches"
  ON public.matches FOR DELETE
  TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- ── Messages ──────────────────────────────────────────────────────────────────
CREATE POLICY "Users can see messages in their matches"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = match_id
        AND (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their matches"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = match_id
        AND (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

-- ── Missions ──────────────────────────────────────────────────────────────────
CREATE POLICY "Public missions are viewable by all"
  ON public.missions FOR SELECT
  USING (is_public = TRUE);

CREATE POLICY "Authenticated users can create missions"
  ON public.missions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their missions"
  ON public.missions FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id);

-- ── Mission participants ───────────────────────────────────────────────────────
CREATE POLICY "Participants viewable by authenticated"
  ON public.mission_participants FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users can join missions"
  ON public.mission_participants FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave missions"
  ON public.mission_participants FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ── Suggestions ───────────────────────────────────────────────────────────────
CREATE POLICY "Suggestions are publicly readable"
  ON public.suggestions FOR SELECT
  USING (TRUE);

CREATE POLICY "Authenticated users can create suggestions"
  ON public.suggestions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ── Suggestion votes ──────────────────────────────────────────────────────────
CREATE POLICY "Votes are publicly readable"
  ON public.suggestion_votes FOR SELECT
  USING (TRUE);

CREATE POLICY "Authenticated users can vote"
  ON public.suggestion_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unvote"
  ON public.suggestion_votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ── Crews ─────────────────────────────────────────────────────────────────────
CREATE POLICY "Public crews are viewable by all"
  ON public.crews FOR SELECT
  USING (is_private = FALSE);

CREATE POLICY "Private crews viewable by members"
  ON public.crews FOR SELECT
  TO authenticated
  USING (
    is_private = FALSE OR
    EXISTS (
      SELECT 1 FROM public.crew_members cm
      WHERE cm.crew_id = id AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create crews"
  ON public.crews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

-- ── Crew members ──────────────────────────────────────────────────────────────
CREATE POLICY "Crew members viewable by all"
  ON public.crew_members FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can join crews"
  ON public.crew_members FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave crews"
  ON public.crew_members FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ── Storage policies ──────────────────────────────────────────────────────────
CREATE POLICY "Avatars publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

-- ─────────────────────────────────────────────────────────────────────────────
-- REALTIME
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable Realtime for messages and suggestions
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.suggestions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.suggestion_votes;

-- ─────────────────────────────────────────────────────────────────────────────
-- SEED: Interests catalog
-- ─────────────────────────────────────────────────────────────────────────────

INSERT INTO public.interests (name, slug, emoji, description, category, is_restricted, min_age, tags, is_active) VALUES
-- Free
('Gaming', 'gaming', '🎮', 'Fortnite, Valorant, LoL, Smash Bros y más. Gamers de todos los niveles.', 'Entertainment', FALSE, NULL, ARRAY['gaming', 'videojuegos', 'esports'], TRUE),
('BBQ & Food', 'bbq-food', '🔥', 'Parrilleros, foodlovers y masters del asador.', 'Food & Drink', FALSE, NULL, ARRAY['bbq', 'parrilla', 'food', 'gastronomia'], TRUE),
('Emprendimiento & Startups', 'startups', '🚀', 'Founders, builders y emprendedores en todos los stages.', 'Business', FALSE, NULL, ARRAY['startups', 'emprendimiento', 'founders', 'vc'], TRUE),
('Música', 'musica', '🎵', 'Músicos, melómanos, productores.', 'Arts', FALSE, NULL, ARRAY['musica', 'bandas', 'conciertos', 'produccion'], TRUE),
('Fotografía', 'fotografia', '📷', 'Street, retratos, paisajes. Análogo o digital.', 'Arts', FALSE, NULL, ARRAY['fotografia', 'photo', 'instagram', 'analogico'], TRUE),
('Fitness & Deporte', 'fitness', '💪', 'Gym, crossfit, calistenia, deportes en general.', 'Health', FALSE, NULL, ARRAY['fitness', 'gym', 'crossfit', 'salud'], TRUE),
('Running & Ciclismo', 'running-ciclismo', '🚴', 'Runners, ciclistas, triatletas.', 'Health', FALSE, NULL, ARRAY['running', 'ciclismo', 'maraton', 'triatlon'], TRUE),
('Padel & Tennis', 'padel-tennis', '🎾', 'Canchas, peloteo, torneos amistosos.', 'Sports', FALSE, NULL, ARRAY['padel', 'tenis', 'raqueta'], TRUE),
('Viajes', 'viajes', '✈️', 'Mochileros, luxury travelers, viajeros locales.', 'Lifestyle', FALSE, NULL, ARRAY['viajes', 'mochilero', 'travel', 'backpacking'], TRUE),
('Tech & AI', 'tech-ai', '🤖', 'Developers, AI builders, tech enthusiasts.', 'Technology', FALSE, NULL, ARRAY['tech', 'ai', 'developers', 'startup', 'llm'], TRUE),
('Idiomas', 'idiomas', '🌍', 'Language learners, nativos, intercambios culturales.', 'Education', FALSE, NULL, ARRAY['idiomas', 'languages', 'intercambio', 'ingles'], TRUE),
('Cine & Series', 'cine-series', '🎬', 'Cinéfilos, series addicts, críticos informales.', 'Entertainment', FALSE, NULL, ARRAY['cine', 'peliculas', 'series', 'netflix'], TRUE),
('Lectura & Literatura', 'lectura', '📚', 'Book clubs, lectores voraces, escritores.', 'Education', FALSE, NULL, ARRAY['lectura', 'libros', 'literatura', 'bookclub'], TRUE),
('Arte & Creatividad', 'arte-creatividad', '🎨', 'Diseñadores, ilustradores, pintores, escultores.', 'Arts', FALSE, NULL, ARRAY['arte', 'diseño', 'ilustracion', 'creatividad'], TRUE),
('Podcasting & Contenido', 'podcasting', '🎙️', 'Podcasters, content creators, storytellers.', 'Media', FALSE, NULL, ARRAY['podcast', 'contenido', 'creator', 'youtube'], TRUE),
('Yoga & Meditación', 'yoga-meditacion', '🧘', 'Practicantes de yoga, meditación, mindfulness.', 'Wellness', FALSE, NULL, ARRAY['yoga', 'meditacion', 'mindfulness', 'bienestar'], TRUE),
('Naturaleza & Hiking', 'naturaleza-hiking', '🏔️', 'Senderismo, acampada, amantes de la naturaleza.', 'Outdoors', FALSE, NULL, ARRAY['hiking', 'senderismo', 'camping', 'naturaleza'], TRUE),
('Pets & Animales', 'pets-animales', '🐾', 'Dueños de mascotas, amantes de los animales.', 'Lifestyle', FALSE, NULL, ARRAY['mascotas', 'perros', 'gatos', 'animales'], TRUE),
('Cocina & Recetas', 'cocina-recetas', '👨‍🍳', 'Chefs caseros, gourmets, experimentadores culinarios.', 'Food & Drink', FALSE, NULL, ARRAY['cocina', 'recetas', 'gastronomia', 'chef'], TRUE),
('Cerveza & Cócteles', 'cerveza-cocteles', '🍺', 'Amantes de la cerveza artesanal, mixología y buenos tragos.', 'Food & Drink', TRUE, 18, ARRAY['cerveza', 'artesanal', 'cocteleria', 'mixologia'], TRUE),
-- Restricted 18+
('Cannabis Culture', 'cannabis-culture', '🌿', 'Cultura, eventos legales, educación. No venta/distribución.', 'Lifestyle', TRUE, 18, ARRAY['cannabis', 'cultura', 'legal', 'educacion'], TRUE),
('Autodescubrimiento', 'autodescubrimiento', '🔮', 'Exploración personal, espiritualidad alternativa.', 'Wellness', TRUE, 18, ARRAY['espiritualidad', 'autodescubrimiento', 'crecimiento'], TRUE),
('Sexualidad & LGBTQ+', 'lgbtq', '🏳️‍🌈', 'Comunidad LGBTQ+, exploración de identidad.', 'Identity', TRUE, 18, ARRAY['lgbtq', 'queer', 'comunidad', 'identidad'], TRUE),
('Bienestar Sexual', 'bienestar-sexual', '💙', 'Educación, salud sexual, conversaciones abiertas.', 'Health', TRUE, 18, ARRAY['salud', 'educacion', 'bienestar'], TRUE),
('Salud Mental & Terapia', 'salud-mental', '🧠', 'Apoyo entre pares, experiencias. No reemplaza profesional.', 'Health', TRUE, 18, ARRAY['salud-mental', 'terapia', 'apoyo', 'psicologia'], TRUE),
('Poliamor & ENM', 'poliamor', '💞', 'Relaciones no convencionales, poliamor ético.', 'Relationships', TRUE, 18, ARRAY['poliamor', 'enm', 'relaciones', 'etico'], TRUE),
('Kink & BDSM Education', 'kink-bdsm', '🖤', 'Solo educativo. Comunidad consciente. Consentimiento primero.', 'Education', TRUE, 18, ARRAY['bdsm', 'kink', 'educacion', 'consentimiento'], TRUE),
('Microdosing & Psicodélicos', 'microdosing', '🍄', 'Educativo, harm reduction, ciencia.', 'Education', TRUE, 18, ARRAY['microdosing', 'psicodelicos', 'educacion', 'ciencia'], TRUE),
('Alcohol & Maridajes', 'alcohol-maridajes', '🍷', 'Vinos, whiskies, destilados premium. Catas y maridajes.', 'Food & Drink', TRUE, 18, ARRAY['vino', 'whisky', 'cata', 'maridaje'], TRUE),
('Religión & Debates', 'religion-debates', '⛪', 'Debates religiosos, deconstrucción, espiritualidad controversial.', 'Philosophy', TRUE, 18, ARRAY['religion', 'debate', 'espiritualidad', 'deconstruccion'], TRUE),
('Política & Activismo', 'politica-activismo', '✊', 'Activismo, política, cambio social.', 'Social', TRUE, 18, ARRAY['politica', 'activismo', 'cambio', 'social'], TRUE),
('True Crime', 'true-crime', '🔍', 'Casos sin resolver, crímenes reales, psicología criminal.', 'Entertainment', TRUE, 18, ARRAY['truecrime', 'crimenes', 'casos', 'psicologia'], TRUE),
('Misterio & Paranormal', 'misterio-paranormal', '👻', 'Paranormal, teorías, fenómenos inexplicables.', 'Entertainment', TRUE, 18, ARRAY['paranormal', 'misterio', 'ovnis', 'conspiraciones'], TRUE),
('Filosofía & Existencialismo', 'filosofia', '🤔', 'Estoicismo, existencialismo, ética. Preguntas sin respuesta.', 'Education', TRUE, 18, ARRAY['filosofia', 'estoicismo', 'etica', 'existencialismo'], TRUE)
ON CONFLICT (slug) DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- SEED: Suggestions (roadmap)
-- ─────────────────────────────────────────────────────────────────────────────

INSERT INTO public.suggestions (type, title, description, use_case, votes_count, status, admin_notes, roadmap_priority, is_anonymous) VALUES
('interest',     'Categoría: Skateboarding',                      'Para conectar con skaters locales y organizar sesiones en skateparks.', 'Encontrar gente con quien skatar sin toxicidad.', 89,  'approved',  NULL, 2, FALSE),
('feature',      'Modo grupo para salir en crew',                 'Poder hacer match en grupo. Tu crew entera conecta con otra crew.', 'Para organizar salidas entre grupos de amigos.', 234, 'approved',  NULL, 1, FALSE),
('interest',     'Categoría: Intercambio de idiomas con nativos', 'Intercambio entre nativos de diferentes idiomas.', 'Practicar inglés con un nativo.', 312, 'launched',  '✅ Disponible como "Idiomas" en la app', NULL, FALSE),
('feature',      'Verificación de perfil con video',              'Un video corto de 10 segundos que verifique que el perfil es real.', 'Más confianza al conectar con extraños.', 156, 'reviewing', 'Evaluando integración con servicios de KYC. ETA Q3.', 2, FALSE),
('interest',     'Categoría: Tarot y esoterismo',                 'Para conectar con personas interesadas en tarot y lectura de energías.', NULL, 45, 'pending', NULL, NULL, FALSE),
('feature',      'Eventos presenciales organizados por Mesh',     'Que Mesh organice meetups oficiales por ciudad y categoría.', 'Un gaming night o BBQ competition con la comunidad.', 428, 'approved', 'Piloto en CDMX Q2 2025. ¡Pronto más detalles!', 3, FALSE),
('interest',     'Categoría: Astrofísica y ciencia',              'Para conectar con entusiastas de la ciencia y astronomía.', NULL, 12, 'pending', NULL, NULL, FALSE),
('improvement',  'Perfil más detallado con videos cortos',        'Poder agregar un video corto de 15s al perfil.', NULL, 203, 'wontdo', 'En evaluación para v2. La identidad visual de Mesh es de fotos por ahora.', NULL, FALSE)
ON CONFLICT DO NOTHING;
