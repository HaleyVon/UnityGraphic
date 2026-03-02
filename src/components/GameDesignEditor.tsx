import React, { useState } from 'react';
import { GameDesignDocument } from '../services/gemini';
import { Download, ArrowRight, ArrowLeft, FileText, Loader2 } from 'lucide-react';

interface GameDesignEditorProps {
  initialDesign: GameDesignDocument;
  onConfirm: (design: GameDesignDocument) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function GameDesignEditor({ initialDesign, onConfirm, onCancel, isLoading }: GameDesignEditorProps) {
  const [design, setDesign] = useState<GameDesignDocument>(initialDesign);

  const handleChange = (field: keyof GameDesignDocument, value: string) => {
    setDesign(prev => ({ ...prev, [field]: value }));
  };

  const handleDownload = () => {
    const content = `# ${design.title}\n\n## 시놉시스\n${design.synopsis}\n\n## 세계관 및 배경\n${design.worldSetting}\n\n## 주요 캐릭터\n${design.mainCharacters}\n\n## 핵심 메커니즘\n${design.coreMechanics}`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${design.title.replace(/[^a-zA-Z0-9가-힣]/g, '_')}_기획서.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-zinc-900 mb-3">게임 기획서 (GDD)</h2>
        <p className="text-zinc-500">
          AI가 작성한 게임 기획서 초안입니다. 내용을 자유롭게 수정하고 마크다운 형식으로 다운로드할 수 있습니다.
          이 기획서를 바탕으로 다음 단계에서 필요한 에셋 목록을 추출합니다.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50 flex justify-between items-center">
          <div className="flex items-center gap-2 text-zinc-700 font-medium">
            <FileText className="w-5 h-5 text-emerald-600" />
            기획서 편집
          </div>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            마크다운(.md) 다운로드
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">게임 타이틀 (가제)</label>
            <input
              type="text"
              value={design.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">시놉시스 (스토리)</label>
            <textarea
              value={design.synopsis}
              onChange={(e) => handleChange('synopsis', e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all leading-relaxed resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">세계관 및 배경</label>
            <textarea
              value={design.worldSetting}
              onChange={(e) => handleChange('worldSetting', e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all leading-relaxed resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">주요 캐릭터 설정</label>
            <textarea
              value={design.mainCharacters}
              onChange={(e) => handleChange('mainCharacters', e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all leading-relaxed resize-y"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-900 mb-2">핵심 메커니즘 (플레이 방식)</label>
            <textarea
              value={design.coreMechanics}
              onChange={(e) => handleChange('coreMechanics', e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all leading-relaxed resize-y"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={onCancel}
          disabled={isLoading}
          className="px-6 py-3 rounded-xl font-medium text-zinc-600 hover:bg-zinc-100 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <ArrowLeft className="w-5 h-5" />
          컨셉 다시 입력하기
        </button>
        <button
          onClick={() => onConfirm(design)}
          disabled={isLoading}
          className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:bg-emerald-400"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              에셋 기획 중...
            </>
          ) : (
            <>
              이 기획으로 에셋 추출하기
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
