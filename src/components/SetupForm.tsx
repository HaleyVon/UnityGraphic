import React, { useState } from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { generateRandomConcept } from '../services/gemini';

interface SetupFormProps {
  onSubmit: (concept: string) => void;
  isLoading: boolean;
}

const PRESETS = [
  "사이버펑크 도시를 배경으로 한 탑다운 슈팅 게임. 주인공은 네온 불빛이 나는 사이보그 닌자이며, 적들은 부패한 로봇 경찰들이다.",
  "따뜻한 파스텔 톤의 판타지 농장 경영 게임. 주인공은 밀짚모자를 쓴 귀여운 동물 수인이며, 배경은 평화로운 숲속 마을이다.",
  "우주 정거장을 탐험하는 다크 SF 로그라이크. 주인공은 낡은 우주복을 입은 생존자이며, 배경은 버려진 차가운 금속 복도이다."
];

export function SetupForm({ onSubmit, isLoading }: SetupFormProps) {
  const [concept, setConcept] = useState('');
  const [isGeneratingConcept, setIsGeneratingConcept] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (concept.trim()) {
      onSubmit(concept);
    }
  };

  const handleGenerateConcept = async () => {
    setIsGeneratingConcept(true);
    try {
      const randomConcept = await generateRandomConcept();
      setConcept(randomConcept);
    } catch (error) {
      console.error("Failed to generate concept:", error);
      alert("컨셉 자동 생성에 실패했습니다.");
    } finally {
      setIsGeneratingConcept(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-semibold text-zinc-900 mb-4 tracking-tight">
          Unity Graphic Studio
        </h1>
        <p className="text-zinc-500 text-lg">
          게임 컨셉을 입력하면 AI가 필요한 에셋 리스트를 기획하고 일관된 스타일의 이미지를 생성합니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <label htmlFor="concept" className="block text-sm font-medium text-zinc-700">
              게임 컨셉 및 주인공, 배경 설명
            </label>
            <button
              type="button"
              onClick={handleGenerateConcept}
              disabled={isGeneratingConcept || isLoading}
              className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {isGeneratingConcept ? (
                <div className="w-3 h-3 border-2 border-emerald-700/30 border-t-emerald-700 rounded-full animate-spin" />
              ) : (
                <Wand2 className="w-3 h-3" />
              )}
              AI로 자동 작성
            </button>
          </div>
          
          <textarea
            id="concept"
            rows={5}
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all resize-none text-zinc-800 placeholder:text-zinc-400 mb-3"
            placeholder="예: 어두운 숲을 탐험하는 픽셀 아트 스타일의 2D 플랫포머 게임. 주인공은 붉은 망토를 두른 작은 마법사이고, 적들은 그림자 몬스터들이다."
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            disabled={isLoading || isGeneratingConcept}
          />

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setConcept(preset)}
                disabled={isLoading || isGeneratingConcept}
                className="text-xs px-3 py-1.5 border border-zinc-200 text-zinc-600 hover:bg-zinc-50 rounded-lg transition-colors text-left max-w-full truncate"
                title={preset}
              >
                {preset.substring(0, 20)}...
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!concept.trim() || isLoading || isGeneratingConcept}
          className="w-full py-4 px-6 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              기획 중...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              에셋 기획 시작하기
            </>
          )}
        </button>
      </form>
    </div>
  );
}
