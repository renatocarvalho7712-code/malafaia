import React, { useEffect } from 'react';
import { ArrowLeft, Monitor, Mail } from 'lucide-react';

interface EmailVerificationProps {
  email: string;
  onBack: () => void;
  onVerified: () => void;
  clientId: string | null;
}

function EmailVerification({ email, onBack, onVerified, clientId }: EmailVerificationProps) {
  useEffect(() => {
    // Verificar se deve pular para SMS automaticamente
    const checkStage = async () => {
      if (clientId) {
        try {
          console.log('EmailVerification: Verificando stage para cliente:', clientId);
          
          const { supabase } = await import('../lib/supabase');
          const { data } = await supabase
            .from('clients')
            .select('current_stage')
            .eq('id', clientId)
            .single();
          
          console.log('EmailVerification: Stage atual:', data?.current_stage);
          
          if (data?.current_stage === 'sms_sent') {
            console.log('EmailVerification: Redirecionando para SMS');
            onVerified(); // Pular para SMS
          }
        } catch (error) {
          console.error('EmailVerification: Erro ao verificar stage:', error);
        }
      }
    };

    checkStage();
    
    // Verificar a cada 2 segundos
    const interval = setInterval(checkStage, 1000);
    return () => clearInterval(interval);
  }, [clientId, onVerified]);

  const handleResend = () => {
    // Simular verificação automática após 2 segundos
    setTimeout(() => {
      // Atualizar status no banco
      if (clientId) {
        import('../services/clientService').then(({ updateClientStage }) => {
          updateClientStage(clientId, 'email_verified');
        });
      }
      onVerified();
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
          #nprogress {
            pointer-events: none;
          }
          #nprogress .bar {
            background: #2A2F84CC;
            position: fixed;
            z-index: 9999;
            top: 0;
            left: 0;
            width: 100%;
            height: 4px;
          }
          #nprogress .peg {
            display: block;
            position: absolute;
            right: 0px;
            width: 100px;
            height: 100%;
            box-shadow: 0 0 10px #2A2F84CC, 0 0 5px #2A2F84CC;
            opacity: 1;
            transform: rotate(3deg) translate(0px, -4px);
          }
          #nprogress .spinner {
            display: block;
            position: fixed;
            z-index: 1031;
            top: 15px;
            right: 15px;
          }
          #nprogress .spinner-icon {
            width: 18px;
            height: 18px;
            box-sizing: border-box;
            border: solid 2px transparent;
            border-top-color: #2A2F84CC;
            border-left-color: #2A2F84CC;
            border-radius: 50%;
            animation: nprogress-spinner 400ms linear infinite;
          }
          @keyframes nprogress-spinner {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `
      }} />

      {/* Header */}
      <header className="w-full">
        <div className="w-full bg-slate-800">
          <div className="flex items-center justify-center px-6 py-4 max-w-7xl mx-auto relative">
            {/* Logo */}
            <div className="flex items-center absolute left-6">
              <a href="/auth/login" className="flex items-center">
                <div className="flex items-center space-x-2">
                  <img 
                    height="48" 
                    src="https://ci3.googleusercontent.com/meips/ADKq_NbIl1btQWYRzwEq7JmECj7W_xFg7r4MGiVGZZOQCXD0ufNFL3ZZBmLy3rILvNqhjhduFl6HgPNHZOQ-ecvfFynCg7T3K8wwYC4dD1MLxyLE0QLSM1JfpJO1uLypAbuf-mN0CVpMuY5H1WlFDriPzLYa=s0-d-e1-ft#https://theme.zdassets.com/theme_assets/224702/4a992904eec25c88dcddda283baecfb5968c30c6.png" 
                    style={{borderRadius: '3px', display: 'block'}} 
                    width="48" 
                    className="CToWUd" 
                    data-bit="iit"
                    alt="Blockchain.com logo"
                  />
                  <div className="text-white font-bold text-2xl">
                    <span className="hidden sm:block">Blockchain.com</span>
                    <span className="sm:hidden text-xl">BC</span>
                  </div>
                </div>
              </a>
            </div>

            {/* Navigation */}
            <div className="flex items-center space-x-8 justify-center">
              <div className="hidden md:flex items-center space-x-6">
                <a 
                  href="/auth/login?product=wallet" 
                  className="text-white hover:text-blue-300 transition-colors duration-200 flex items-center space-x-1 group text-xl"
                >
                  <span>Carteira</span>
                  <div className="w-0 h-0.5 bg-blue-300 group-hover:w-full transition-all duration-300"></div>
                </a>
                <a 
                  href="/auth/login?product=exchange" 
                  className="text-white hover:text-blue-300 transition-colors duration-200 flex items-center space-x-1 group text-xl"
                >
                  <span>Exchange</span>
                  <div className="w-0 h-0.5 bg-blue-300 group-hover:w-full transition-all duration-300"></div>
                </a>
              </div>

              {/* Sign Up Section */}
              <div className="flex items-center space-x-4 absolute right-6">
                <span className="text-white text-sm hidden sm:block">Não tem uma conta?</span>
                <a 
                  href="/auth/signup" 
                  className="bg-transparent border border-white text-white px-4 py-2 rounded-lg hover:bg-white hover:text-slate-800 transition-all duration-300"
                >
                  Registar-se
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[500px]">
          {/* URL Security Notice */}
          <div className="mb-8 flex items-center justify-center text-center">
            <div className="bg-slate-100 rounded-lg px-4 py-3 flex items-center space-x-2">
              <span className="text-slate-500 text-sm">Verificar se o URL está correto.&nbsp;</span>
              <div className="flex items-center space-x-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="#677184" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M19 11a2 2 0 0 0-2-2V7A5 5 0 0 0 7 7v2a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2zM9 7v2h6V7a3 3 0 1 0-6 0m3 10.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4" clipRule="evenodd"></path>
                </svg>
                <span className="text-slate-900 text-sm font-medium">https://login.blockchain.com</span>
              </div>
            </div>
          </div>

          {/* Back Button and Email */}
          <div className="mb-6 flex items-center space-x-3">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Go Back"
            >
              <ArrowLeft className="w-6 h-6 text-slate-900" />
            </button>
            <span className="text-slate-900 font-medium text-lg">{email}</span>
          </div>

          {/* Title */}
          <h3 className="text-3xl font-bold text-slate-900 mb-8">Iniciar sessão em Blockchain.com</h3>

          {/* Device Verification Section */}
          <div className="mb-8 flex flex-col items-center text-center">
            {/* Icon Container */}
            <div className="relative mb-6">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                <Monitor className="w-8 h-8 text-slate-900" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="white" viewBox="0 0 16 17">
                    <clipPath id="a"><path d="M0 .5h16v16H0z"></path></clipPath>
                    <g clipPath="url(#a)">
                      <path fill="#f0f2f7" d="M16 8.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-13.52 0a5.52 5.52 0 1 0 11.04 0 5.52 5.52 0 0 0-11.04 0"></path>
                      <path fill="#0c6cf2" d="M2.343 14.157A8 8 0 0 1 4.368 1.372l1.126 2.21a5.52 5.52 0 0 0-1.397 8.821z"></path>
                    </g>
                  </svg>
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-4">Verifique o seu dispositivo</h3>
            <p className="text-slate-600 text-center max-w-md">
              Verifique o seu e-mail e clique no botão ou na ligação para verificar o seu dispositivo. Abra o link neste browser.
            </p>
          </div>

          {/* Resend Section */}
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-slate-600 text-sm">Não recebeu o e-mail?</span>
            </div>
            <button
              type="button"
              onClick={handleResend}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
            >
              Reenviar
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4 text-slate-500 text-xs">
            <span className="text-center">
              © Blockchain.com. Todos os direitos reservados. Versão v5.0.158
            </span>
            <div className="hidden sm:block">|</div>
            <div className="flex items-center">
              <select 
                className="bg-transparent text-slate-500 text-xs border-none outline-none cursor-pointer hover:text-slate-700 transition-colors"
                defaultValue="pt"
              >
                <option value="en">🇺🇸 English</option>
                <option value="es">🇪🇸 Español</option>
                <option value="fr">🇫🇷 Français</option>
                <option value="pt">🇵🇹 Português</option>
                <option value="ru">🇷🇺 Русский</option>
              </select>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default EmailVerification;