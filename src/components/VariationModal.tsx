import React, { useState } from 'react';
import { X, LayoutGrid, Copy, Sparkles } from 'lucide-react';
import { AssetPlan } from '../types';

interface VariationModalProps {
  asset: AssetPlan;
  onClose: () => void;
  onSubmit: (type: 'sprite' | 'variation', count: number) => void;
}

export function VariationModal({ asset, onClose, onSubmit }: VariationModalProps) {
  const [type, setType] = useState<'sprite' | 'variation'>(asset.type === 'character' ? 'sprite' : 'variation');
  const [count, setCount] = useState<number>(3);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-zinc-900">베리에이션 생성</h3>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-4 p-3 bg-zinc-50 rounded-xl border border-zinc-200 mb-6">
            <div className="w-16 h-16 bg-checkerboard rounded-lg border border-zinc-200 overflow-hidden shrink-0">
              <img src={asset.imageUrl} alt={asset.name} className="w-full h-full object-contain" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-900 line-clamp-1">{asset.name}</p>
              <p className="text-xs text-zinc-500 uppercase mt-1">{asset.type}</p>
            </div>
          </div>

          <label className="block text-sm font-medium text-zinc-700 mb-3">생성 타입</label>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              onClick={() => setType('sprite')}
              disabled={asset.type !== 'character'}
              className={`p-4 rounded-xl border text-left transition-all ${
                type === 'sprite' 
                  ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' 
                  : 'border-zinc-200 hover:border-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-zinc-200'
              }`}
            >
              <LayoutGrid className={`w-5 h-5 mb-2 ${type === 'sprite' ? 'text-emerald-600' : 'text-zinc-500'}`} />
              <div className={`font-medium text-sm ${type === 'sprite' ? 'text-emerald-900' : 'text-zinc-700'}`}>스프라이트 시트</div>
              <div className="text-xs text-zinc-500 mt-1">캐릭터 애니메이션 프레임</div>
            </button>
            <button
              onClick={() => setType('variation')}
              className={`p-4 rounded-xl border text-left transition-all ${
                type === 'variation' 
                  ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500' 
                  : 'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <Copy className={`w-5 h-5 mb-2 ${type === 'variation' ? 'text-emerald-600' : 'text-zinc-500'}`} />
              <div className={`font-medium text-sm ${type === 'variation' ? 'text-emerald-900' : 'text-zinc-700'}`}>디자인 베리에이션</div>
              <div className="text-xs text-zinc-500 mt-1">다른 형태나 색상 파생형</div>
            </button>
          </div>

          {type === 'variation' && (
            <div className="mb-6 animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-sm font-medium text-zinc-700 mb-3">생성 개수 (한 이미지 내)</label>
              <div className="flex gap-3">
                {[1, 2, 3].map(num => (
                  <button
                    key={num}
                    onClick={() => setCount(num)}
                    className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                      count === num 
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                        : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    {num}개
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => onSubmit(type, count)}
          className="w-full py-3.5 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          확장 에셋 생성하기
        </button>
      </div>
    </div>
  );
}
