import React, { useState } from 'react';
import { ApiKeyPrompt } from './components/ApiKeyPrompt';
import { SetupForm } from './components/SetupForm';
import { GameDesignEditor } from './components/GameDesignEditor';
import { PlanEditor } from './components/PlanEditor';
import { Generator } from './components/Generator';
import { AssetPlan } from './types';
import { generateAssetPlan, generateGameDesign, GameDesignDocument } from './services/gemini';

type AppStep = 'auth' | 'setup' | 'design' | 'planning' | 'generating';

export default function App() {
  const [step, setStep] = useState<AppStep>('auth');
  const [isPlanning, setIsPlanning] = useState(false);
  const [gameDesign, setGameDesign] = useState<GameDesignDocument | null>(null);
  const [plan, setPlan] = useState<AssetPlan[]>([]);
  const [globalStyle, setGlobalStyle] = useState('');
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");

  const handleKeySelected = () => {
    setStep('setup');
  };

  const handleSetupSubmit = async (concept: string) => {
    setIsPlanning(true);
    try {
      const design = await generateGameDesign(concept);
      setGameDesign(design);
      setStep('design');
    } catch (error) {
      console.error("Failed to generate game design:", error);
      alert("기획서 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsPlanning(false);
    }
  };

  const handleDesignConfirm = async (design: GameDesignDocument) => {
    setGameDesign(design);
    setIsPlanning(true);
    try {
      const result = await generateAssetPlan(design);
      setPlan(result.plan);
      setGlobalStyle(result.style);
      setStep('planning');
    } catch (error) {
      console.error("Failed to generate asset plan:", error);
      alert("에셋 기획에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsPlanning(false);
    }
  };

  const handleDesignCancel = () => {
    setStep('setup');
  };

  const handlePlanConfirm = (updatedPlan: AssetPlan[], updatedStyle: string, size: "1K" | "2K" | "4K") => {
    setPlan(updatedPlan);
    setGlobalStyle(updatedStyle);
    setImageSize(size);
    setStep('generating');
  };

  const handlePlanCancel = () => {
    setStep('design');
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {step === 'auth' && <ApiKeyPrompt onKeySelected={handleKeySelected} />}
      
      {step !== 'auth' && (
        <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">SG</span>
              </div>
              <span className="font-semibold text-zinc-900 tracking-tight">Unity Graphic Studio</span>
            </div>
            
            {/* Progress Steps */}
            <div className="hidden md:flex items-center gap-3 text-sm font-medium">
              <span className={step === 'setup' ? 'text-emerald-600' : 'text-zinc-400'}>1. 컨셉</span>
              <span className="text-zinc-300">/</span>
              <span className={step === 'design' ? 'text-emerald-600' : 'text-zinc-400'}>2. 기획서</span>
              <span className="text-zinc-300">/</span>
              <span className={step === 'planning' ? 'text-emerald-600' : 'text-zinc-400'}>3. 에셋 기획</span>
              <span className="text-zinc-300">/</span>
              <span className={step === 'generating' ? 'text-emerald-600' : 'text-zinc-400'}>4. 생성</span>
            </div>
          </div>
        </header>
      )}

      <main className="max-w-7xl mx-auto px-6 py-12">
        {step === 'setup' && (
          <SetupForm onSubmit={handleSetupSubmit} isLoading={isPlanning} />
        )}

        {step === 'design' && gameDesign && (
          <GameDesignEditor
            initialDesign={gameDesign}
            onConfirm={handleDesignConfirm}
            onCancel={handleDesignCancel}
            isLoading={isPlanning}
          />
        )}
        
        {step === 'planning' && (
          <PlanEditor 
            initialPlan={plan} 
            globalStyle={globalStyle}
            onConfirm={handlePlanConfirm}
            onCancel={handlePlanCancel}
          />
        )}

        {step === 'generating' && (
          <Generator 
            plan={plan} 
            globalStyle={globalStyle} 
            imageSize={imageSize}
            onComplete={() => {}} 
          />
        )}
      </main>
    </div>
  );
}
