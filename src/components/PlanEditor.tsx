import React, { useState } from 'react';
import { AssetPlan } from '../types';
import { Plus, Trash2, Play, Edit2, Check, Image as ImageIcon } from 'lucide-react';

interface PlanEditorProps {
  initialPlan: AssetPlan[];
  globalStyle: string;
  onConfirm: (plan: AssetPlan[], style: string, imageSize: "1K" | "2K" | "4K") => void;
  onCancel: () => void;
}

export function PlanEditor({ initialPlan, globalStyle: initialStyle, onConfirm, onCancel }: PlanEditorProps) {
  const [plan, setPlan] = useState<AssetPlan[]>(initialPlan);
  const [globalStyle, setGlobalStyle] = useState(initialStyle);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");

  const handleAddAsset = () => {
    const newAsset: AssetPlan = {
      id: Math.random().toString(36).substring(2, 9),
      name: '새 에셋',
      type: 'object',
      description: '에셋 설명을 입력하세요.',
      status: 'pending'
    };
    setPlan([...plan, newAsset]);
    setEditingId(newAsset.id);
  };

  const handleRemoveAsset = (id: string) => {
    setPlan(plan.filter(a => a.id !== id));
  };

  const handleUpdateAsset = (id: string, updates: Partial<AssetPlan>) => {
    setPlan(plan.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'character': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'background': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'object': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'ui': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'character': return '캐릭터';
      case 'background': return '배경';
      case 'object': return '오브젝트';
      case 'ui': return 'UI';
      default: return type;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900 mb-2">에셋 생성 계획</h2>
          <p className="text-zinc-500">AI가 제안한 리스트입니다. 필요에 따라 수정하거나 추가하세요.</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-zinc-200 shadow-sm">
            <span className="text-xs font-medium text-zinc-500 pl-2 pr-1">해상도:</span>
            {(['1K', '2K', '4K'] as const).map((size) => (
              <button
                key={size}
                onClick={() => setImageSize(size)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  imageSize === size
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {size}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              다시 기획하기
            </button>
            <button
              onClick={() => onConfirm(plan, globalStyle, imageSize)}
              className="px-4 py-2 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 transition-colors flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              이대로 생성 시작
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6 mb-8">
        <label className="block text-sm font-medium text-zinc-700 mb-2">
          글로벌 아트 스타일 (모든 이미지에 공통 적용)
        </label>
        <textarea
          value={globalStyle}
          onChange={(e) => setGlobalStyle(e.target.value)}
          rows={2}
          className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all resize-none text-zinc-800 font-mono text-sm"
        />
      </div>

      <div className="space-y-4">
        {plan.map((asset) => (
          <div key={asset.id} className="bg-white rounded-xl border border-zinc-200 p-5 flex gap-4 items-start group transition-all hover:border-zinc-300">
            {editingId === asset.id ? (
              <div className="flex-1 grid grid-cols-12 gap-4">
                <div className="col-span-3">
                  <input
                    type="text"
                    value={asset.name}
                    onChange={(e) => handleUpdateAsset(asset.id, { name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm"
                    placeholder="에셋 이름"
                  />
                </div>
                <div className="col-span-3">
                  <select
                    value={asset.type}
                    onChange={(e) => handleUpdateAsset(asset.id, { type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm"
                  >
                    <option value="character">캐릭터</option>
                    <option value="background">배경</option>
                    <option value="object">오브젝트</option>
                    <option value="ui">UI</option>
                  </select>
                </div>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={asset.description}
                    onChange={(e) => handleUpdateAsset(asset.id, { description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-sm font-mono"
                    placeholder="영문 프롬프트 묘사"
                  />
                </div>
                <div className="col-span-1 flex justify-end">
                  <button onClick={() => setEditingId(null)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                    <Check className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${getTypeColor(asset.type)}`}>
                      {getTypeLabel(asset.type)}
                    </span>
                    <h3 className="font-medium text-zinc-900">{asset.name}</h3>
                  </div>
                  <p className="text-sm text-zinc-500 font-mono line-clamp-2">{asset.description}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditingId(asset.id)} className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-lg">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleRemoveAsset(asset.id)} className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        <button
          onClick={handleAddAsset}
          className="w-full py-4 rounded-xl border-2 border-dashed border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          에셋 추가하기
        </button>
      </div>
    </div>
  );
}
