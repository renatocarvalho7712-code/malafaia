import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { getAllClients, getTotalClicks, updateClientStage } from '../services/clientService';
import type { Client } from '../lib/supabase';
import { 
  Users, 
  MousePointer, 
  Mail, 
  Smartphone, 
  CheckCircle, 
  MapPin,
  Clock,
  Eye,
  EyeOff,
  LogOut,
  Shield
} from 'lucide-react';

interface AdminPanelProps {
  onLogout: () => void;
}

function AdminPanel({ onLogout }: AdminPanelProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    loadData();
    
    // Atualizar dados a cada 5 segundos
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [clientsData, clicksCount] = await Promise.all([
        getAllClients(),
        getTotalClicks()
      ]);
      
      setClients(clientsData);
      setTotalClicks(clicksCount);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStageUpdate = async (clientId: string, newStage: string) => {
    console.log(`Atualizando cliente ${clientId} para stage: ${newStage}`);
    
    const success = await updateClientStage(clientId, newStage);
    if (success) {
      console.log(`Cliente ${clientId} atualizado para stage: ${newStage}`);
      await loadData(); // Recarregar dados
    } else {
      console.error(`Erro ao atualizar cliente ${clientId} para stage: ${newStage}`);
      alert('Erro ao atualizar cliente. Verifique o console para mais detalhes.');
    }
  };

  const togglePasswordVisibility = (clientId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [clientId]: !prev[clientId]
    }));
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'login': return 'bg-gray-100 text-gray-800';
      case 'email_sent': return 'bg-blue-100 text-blue-800';
      case 'email_verified': return 'bg-yellow-100 text-yellow-800';
      case 'sms_sent': return 'bg-purple-100 text-purple-800';
      case 'sms_verified': return 'bg-orange-100 text-orange-800';
      case 'released': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageText = (stage: string) => {
    switch (stage) {
      case 'login': return 'Login Inicial';
      case 'email_sent': return 'Email Enviado';
      case 'email_verified': return 'Email Verificado';
      case 'sms_sent': return 'SMS Enviado';
      case 'sms_verified': return 'SMS Verificado';
      case 'released': return 'Cliente Liberado';
      default: return stage;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando painel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Painel Administrativo</h1>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Clientes</p>
                <p className="text-2xl font-bold text-gray-900">{clients.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <MousePointer className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Cliques</p>
                <p className="text-2xl font-bold text-gray-900">{totalClicks}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Clientes Liberados</p>
                <p className="text-2xl font-bold text-gray-900">
                  {clients.filter(c => c.current_stage === 'released').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clients Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Clientes Ativos</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credenciais
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Localização
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {clients.map((client) => (
                  <tr key={client.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">IP: {client.ip_address || 'N/A'}</div>
                        <div className="text-gray-500 text-xs">
                          {new Date(client.created_at).toLocaleString('pt-BR')}
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900 mb-1">
                          <strong>Email:</strong> {client.login_email || 'N/A'}
                        </div>
                        <div className="flex items-center space-x-2">
                          <strong className="text-gray-900">Senha:</strong>
                          <span className="text-gray-900">
                            {showPasswords[client.id] ? client.password : '••••••••'}
                          </span>
                          <button
                            onClick={() => togglePasswordVisibility(client.id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords[client.id] ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {client.sms_code && (
                          <div className="text-gray-900 mt-1">
                            <strong>SMS:</strong> {client.sms_code}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {client.latitude && client.longitude ? (
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span>{client.latitude.toFixed(4)}, {client.longitude.toFixed(4)}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStageColor(client.current_stage)}`}>
                        {getStageText(client.current_stage)}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-y-2">
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => handleStageUpdate(client.id, 'email_sent')}
                          disabled={client.current_stage === 'released'}
                          className="flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email</span>
                        </button>
                        
                        <button
                          onClick={() => handleStageUpdate(client.id, 'sms_sent')}
                          disabled={client.current_stage === 'released'}
                          className="flex items-center space-x-1 px-3 py-1 bg-purple-600 text-white rounded text-xs hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                          <Smartphone className="w-3 h-3" />
                          <span>2FA SMS</span>
                        </button>
                        
                        <button
                          onClick={() => handleStageUpdate(client.id, 'released')}
                          disabled={client.current_stage === 'released'}
                          className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                          <CheckCircle className="w-3 h-3" />
                          <span>Liberar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {clients.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum cliente encontrado</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;