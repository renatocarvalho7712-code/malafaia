import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';

interface SmsVerificationProps {
  onBack: () => void;
  clientId: string | null;
}

function SmsVerification({ onBack, clientId }: SmsVerificationProps) {
  const [codes, setCodes] = useState(['', '', '', '', '']);
  const [countdown, setCountdown] = useState(253);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleInputChange = (index: number, value: string) => {
    // Permitir apenas 1 caractere (letra ou número)
    if (value.length > 1) return;
    
    // Permitir apenas letras e números
    if (value && !/^[a-zA-Z0-9]$/.test(value)) return;

    const newCodes = [...codes];
    newCodes[index] = value.toUpperCase();
    setCodes(newCodes);

    // Auto-focus próximo campo se inseriu um caractere
    if (value && index < codes.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Se pressionar Backspace e o campo está vazio, voltar para o anterior
    if (e.key === 'Backspace' && codes[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    // Se pressionar Backspace e o campo tem conteúdo, limpar e ficar no mesmo campo
    else if (e.key === 'Backspace' && codes[index] !== '') {
      const newCodes = [...codes];
      newCodes[index] = '';
      setCodes(newCodes);
    }
    // Permitir navegação com setas
    else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    else if (e.key === 'ArrowRight' && index < codes.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').toUpperCase();
    const pastedChars = pastedData.replace(/[^A-Z0-9]/g, '').split('').slice(0, codes.length);
    
    const newCodes = [...codes];
    pastedChars.forEach((char, index) => {
      if (index < newCodes.length) {
        newCodes[index] = char;
      }
    });
    setCodes(newCodes);
    
    // Focar no próximo campo vazio ou no último campo preenchido
    const nextEmptyIndex = newCodes.findIndex(code => code === '');
    const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : Math.min(pastedChars.length, codes.length - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const isFormComplete = codes.every(code => code.length === 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormComplete && clientId) {
      const smsCode = codes.join('');
      
      // Registrar código SMS
      const { recordSmsCode, updateClientStage } = await import('../services/clientService');
      await recordSmsCode(clientId, smsCode);
      await updateClientStage(clientId, 'sms_verified');
    }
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

          {/* Back Button */}
          <div className="mb-6">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Go Back"
            >
              <ArrowLeft className="w-6 h-6 text-slate-900" />
            </button>
          </div>

          {/* Title */}
          <h3 className="text-3xl font-bold text-slate-900 mb-4">
            Introduza o código enviado para o seu número de telefone
          </h3>

          {/* Subtitle */}
          <p className="text-slate-600 mb-8">
            Isto ajuda a manter a sua conta segura, verificando se é realmente você.
          </p>

          {/* 2FA Form */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Code Input Fields */}
            <div className="flex justify-center space-x-2 mb-8">
              {codes.map((code, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  id={`code-${index + 1}`}
                  maxLength={1}
                  inputMode="text"
                  value={code}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="w-12 h-12 text-center text-xl font-semibold border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors uppercase"
                />
              ))}
            </div>

            {/* Submit Button */}
            {isFormComplete && (
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Verificar Código
              </button>
            )}

            {/* Resend Button */}
            <button
              type="button"
              disabled={countdown > 0}
              className="w-full bg-gray-300 text-gray-500 font-semibold py-3 px-4 rounded-lg cursor-not-allowed transition-colors duration-200"
            >
              {countdown > 0 ? `Reenviar código em ${countdown}` : 'Reenviar código'}
            </button>
          </form>

          {/* Reset 2FA Link */}
          <div className="mt-8 text-center">
            <span className="text-slate-600 text-sm">
              Perdeu o acesso ao seu dispositivo 2FA?{' '}
              <a 
                href="/auth/reset-2fa" 
                className="text-blue-600 hover:text-blue-700 transition-colors underline"
              >
                Reiniciar agora
              </a>
            </span>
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

export default SmsVerification;