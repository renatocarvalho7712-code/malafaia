/*
  # Corrigir políticas RLS para permitir inserção de clientes

  1. Problema
    - Políticas RLS muito restritivas estão bloqueando inserção de dados
    - Usuários anônimos não conseguem inserir/atualizar dados

  2. Solução
    - Remover políticas restritivas
    - Criar políticas mais permissivas para usuários anônimos
    - Manter segurança para administradores

  3. Mudanças
    - Permitir inserção e atualização para usuários anônimos
    - Permitir acesso total para usuários autenticados (admin)
*/

-- Remover todas as políticas existentes para recriar
DROP POLICY IF EXISTS "Admin can do everything on clients" ON clients;
DROP POLICY IF EXISTS "Admin can do everything on clicks" ON clicks;
DROP POLICY IF EXISTS "Anonymous can insert clients" ON clients;
DROP POLICY IF EXISTS "Anonymous can update own client" ON clients;
DROP POLICY IF EXISTS "Anonymous can insert clicks" ON clicks;

-- Políticas para tabela clients
-- Permitir inserção para usuários anônimos
CREATE POLICY "Allow anonymous insert clients"
  ON clients
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Permitir atualização para usuários anônimos
CREATE POLICY "Allow anonymous update clients"
  ON clients
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Permitir leitura para usuários anônimos (necessário para verificar stages)
CREATE POLICY "Allow anonymous select clients"
  ON clients
  FOR SELECT
  TO anon
  USING (true);

-- Permitir tudo para usuários autenticados (admin)
CREATE POLICY "Allow authenticated all clients"
  ON clients
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Políticas para tabela clicks
-- Permitir inserção para usuários anônimos
CREATE POLICY "Allow anonymous insert clicks"
  ON clicks
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Permitir tudo para usuários autenticados (admin)
CREATE POLICY "Allow authenticated all clicks"
  ON clicks
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);