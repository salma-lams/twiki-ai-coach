-- ════════════════════════════════════════════
--  TWIKI v2 — Database Schema
--  Run in: supabase.com → SQL Editor
-- ════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- PROFILES
CREATE TABLE profiles (
  id          UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name   TEXT,
  avatar_url  TEXT,
  goals       TEXT[] DEFAULT '{}',
  streak      INTEGER DEFAULT 0,
  is_pro      BOOLEAN DEFAULT FALSE,
  pro_since   TIMESTAMPTZ,
  onboarded   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- TODOS
CREATE TABLE todos (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  text       TEXT NOT NULL,
  done       BOOLEAN DEFAULT FALSE,
  category   TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- JOURNAL ENTRIES
CREATE TABLE journal_entries (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  text        TEXT NOT NULL,
  mood        INTEGER DEFAULT 3,
  ai_analysis JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- CHAT MESSAGES
CREATE TABLE chat_messages (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role       TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- HABITS
CREATE TABLE habits (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name       TEXT NOT NULL,
  icon       TEXT DEFAULT '⭐',
  category   TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- HABIT LOGS
CREATE TABLE habit_logs (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  habit_id   UUID REFERENCES habits(id) ON DELETE CASCADE NOT NULL,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date       DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(habit_id, date)
);

-- ── ROW LEVEL SECURITY ──────────────────────
ALTER TABLE profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos           ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages   ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits          ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_logs      ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own profile"  ON profiles        FOR ALL USING (auth.uid() = id);
CREATE POLICY "own todos"    ON todos           FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own journal"  ON journal_entries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own chat"     ON chat_messages   FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own habits"   ON habits          FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own logs"     ON habit_logs      FOR ALL USING (auth.uid() = user_id);

-- ── AUTO-CREATE PROFILE ON SIGNUP ───────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
