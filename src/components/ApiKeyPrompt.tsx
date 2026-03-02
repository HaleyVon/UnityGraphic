import React, { useEffect, useState } from 'react';
import { KeyRound, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

interface ApiKeyPromptProps {
  onKeySelected: () => void;
}

export function ApiKeyPrompt({ onKeySelected }: ApiKeyPromptProps) {
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    try {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (hasKey) {
          onKeySelected();
        } else {
          setChecking(false);
        }
      } else {
        // Fallback if not in AI Studio environment
        console.warn("AI Studio API not found, assuming key exists for local dev.");
        onKeySelected();
      }
    } catch (err) {
      console.error("Error checking API key:", err);
      setChecking(false);
    }
  };

  const handleSelectKey = async () => {
    try {
      setError(null);
      if (window.aistudio?.openSelectKey) {
        await window.aistudio.openSelectKey();
        // Assume success after opening dialog to mitigate race conditions
        onKeySelected();
      }
    } catch (err: any) {
      console.error("Error selecting API key:", err);
      if (err?.message?.includes("Requested entity was not found")) {
        setError("API 키를 찾을 수 없습니다. 다시 시도해주세요.");
      } else {
        setError("API 키 선택 중 오류가 발생했습니다.");
      }
    }
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950 text-zinc-200">
        <div className="animate-pulse">API 키 상태 확인 중...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 text-zinc-200 p-6">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl text-center">
        <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <KeyRound className="w-8 h-8 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-semibold text-white mb-4">API 키가 필요합니다</h1>
        <p className="text-zinc-400 mb-8 leading-relaxed">
          고품질 게임 에셋 생성을 위해 Gemini 3 Pro Image 모델을 사용합니다. 
          계속하려면 결제가 설정된 Google Cloud 프로젝트의 API 키를 선택해주세요.
        </p>
        
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-left">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <button
          onClick={handleSelectKey}
          className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium rounded-xl transition-colors"
        >
          API 키 선택하기
        </button>
        
        <p className="mt-6 text-xs text-zinc-500">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noreferrer"
            className="underline hover:text-zinc-300"
          >
            결제 설정 문서 보기
          </a>
        </p>
      </div>
    </div>
  );
}
