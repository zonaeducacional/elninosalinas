-- Schema para o app Clima Quest: El Niño 2026/27
-- Cole este código no SQL Editor do seu projeto Supabase e clique em RUN.

CREATE TABLE IF NOT EXISTS public.profiles (
  id text PRIMARY KEY,
  email text NOT NULL,
  xp integer DEFAULT 0,
  level integer DEFAULT 1,
  weekly_mission_completed boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS (Row Level Security) para segurança
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Como estamos usando um MVP sem Auth completo do Supabase (Apenas inserindo os dados via anon key para facilitar o acesso de escolas),
-- vamos permitir acesso anônimo total a esta tabela (LEMBRE-SE: Em produção, mude isso para usar Supabase Auth real).
CREATE POLICY "Permitir acesso total publico" ON public.profiles FOR ALL USING (true);
