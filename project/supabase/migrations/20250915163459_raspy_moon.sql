/*
  # Setup limpo do sistema administrativo

  1. Novas Tabelas (se não existirem)
    - `clients` - dados dos clientes
    - `clicks` - registro de cliques

  2. Segurança
    - RLS habilitado
    - Políticas criadas apenas se não existirem
*/

-- Criar tabelas apenas se não existirem
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text,
  user_agent text,
  login_email text,
  password text,
  sms_code text,
  latitude numeric,
  longitude numeric,
  current_stage text DEFAULT 'login',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id),
  timestamp timestamptz DEFAULT now()
);

-- Habilitar RLS (não dá erro se já estiver habilitado)
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE clicks ENABLE ROW LEVEL SECURITY;

-- Remover políticas existentes para recriar
DROP POLICY IF EXISTS "Admin can do everything on clients" ON clients;
DROP POLICY IF EXISTS "Admin can do everything on clicks" ON clicks;
DROP POLICY IF EXISTS "Anonymous can insert clients" ON clients;
DROP POLICY IF EXISTS "Anonymous can update own client" ON clients;
DROP POLICY IF EXISTS "Anonymous can insert clicks" ON clicks;

-- Criar políticas limpas
CREATE POLICY "Admin can do everything on clients"
  ON clients
  FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Admin can do everything on clicks"
  ON clicks
  FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous can insert clients"
  ON clients
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anonymous can update own client"
  ON clients
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Anonymous can insert clicks"
  ON clicks
  FOR INSERT
  TO anon
  WITH CHECK (true);