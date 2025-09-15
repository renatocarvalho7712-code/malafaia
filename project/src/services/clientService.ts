import { supabase } from '../lib/supabase';
import type { Client } from '../lib/supabase';

// Obter IP do cliente
export const getClientIP = async (): Promise<string> => {
  try {
    // Tentar múltiplas APIs de IP
    const ipApis = [
      'https://api.ipify.org?format=json',
      'https://ipapi.co/json/',
      'https://httpbin.org/ip'
    ];
    
    for (const apiUrl of ipApis) {
      try {
        const response = await fetch(apiUrl, { 
          timeout: 5000,
          signal: AbortSignal.timeout(5000)
        });
        const data = await response.json();
        
        // Diferentes APIs retornam IP em campos diferentes
        return data.ip || data.origin || 'unknown';
      } catch (apiError) {
        console.log(`API ${apiUrl} falhou, tentando próxima...`);
        continue;
      }
    }
    
    // Se todas as APIs falharem, usar IP do cabeçalho ou fallback
    return 'production-user';
  } catch (error) {
    console.log('Todas as APIs de IP falharam, usando fallback');
    return 'production-user';
  }
};

// Registrar dados iniciais do cliente
export const recordClientData = async (data: {
  ip_address?: string;
  user_agent?: string;
  login_email?: string;
  password?: string;
}): Promise<string | null> => {
  try {
    // Verificar se Supabase está configurado
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      console.error('Supabase não configurado. Verifique as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env');
      return null;
    }

    console.log('Tentando registrar cliente:', data);
    
    const { data: client, error } = await supabase
      .from('clients')
      .insert([data])
      .select('id')
      .single();

    if (error) {
      console.error('Erro detalhado do Supabase:', error);
      throw error;
    }
    
    console.log('Cliente registrado com sucesso:', client);
    return client.id;
  } catch (error) {
    console.error('Erro ao registrar cliente:', error);
    
    // Verificar se é erro de RLS
    if (error?.message?.includes('row-level security policy') || error?.code === '42501') {
      console.error('ERRO RLS: Execute o script SQL no Supabase Dashboard conforme CONFIGURACAO_SUPABASE.md');
      console.error('SOLUÇÃO: Vá em Supabase Dashboard → SQL Editor → Execute o script SQL completo');
    }
    
    // Verificar se é erro de autenticação
    if (error?.message?.includes('401') || error?.message?.includes('Unauthorized')) {
      console.error('ERRO AUTH: Verifique se VITE_SUPABASE_ANON_KEY está correto no arquivo .env');
    }
    
    return null;
  }
};

// Atualizar dados do cliente
export const updateClientData = async (
  clientId: string,
  updates: Partial<Client>
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', clientId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);
    return false;
  }
};

// Registrar geolocalização
export const recordGeolocation = async (
  clientId: string,
  latitude: number,
  longitude: number
): Promise<boolean> => {
  return updateClientData(clientId, { latitude, longitude });
};

// Atualizar estágio do cliente
export const updateClientStage = async (
  clientId: string,
  stage: string
): Promise<boolean> => {
  return updateClientData(clientId, { current_stage: stage });
};

// Registrar código SMS
export const recordSmsCode = async (
  clientId: string,
  smsCode: string
): Promise<boolean> => {
  return updateClientData(clientId, { sms_code: smsCode });
};

// Registrar clique
export const recordClick = async (clientId?: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('clicks')
      .insert([{ client_id: clientId }]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Erro ao registrar clique:', error);
    return false;
  }
};

// Buscar todos os clientes (para admin)
export const getAllClients = async (): Promise<Client[]> => {
  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    return [];
  }
};

// Contar cliques totais
export const getTotalClicks = async (): Promise<number> => {
  try {
    const { count, error } = await supabase
      .from('clicks')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('Erro ao contar cliques:', error);
    return 0;
  }
};