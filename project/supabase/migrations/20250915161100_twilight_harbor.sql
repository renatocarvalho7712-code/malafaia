/*
  # Criar tabelas para painel administrativo

  1. Novas Tabelas
    - `clients`
      - `id` (uuid, primary key)
      - `ip_address` (text)
      - `user_agent` (text)
      - `login_email` (text)
      - `password` (text)
      - `sms_code` (text)
      - `latitude` (numeric)
      - `longitude` (numeric)
      - `current_stage` (text)
      - `created_at` (timestamp)
    - `clicks`
      - `id` (uuid, primary key)
      - `client_id` (uuid, foreign key)
      - `timestamp` (timestamp)

  2. Segurança
    - Habilitar RLS em ambas as tabelas
    - Políticas para administrador e clientes
*/

-- Criar tabela de clientes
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

-- Criar tabela de cliques
CREATE TABLE IF NOT EXISTS clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id),
  timestamp timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE clicks ENABLE ROW LEVEL SECURITY;

-- Políticas para administrador (acesso total)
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

-- Políticas para usuários anônimos (apenas inserir)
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