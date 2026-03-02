import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { AssetPlan } from '../types';

interface AddAssetModalProps {
  onClose: () => void;
  onSubmit: (asset: AssetPlan) => void;
}

export function AddAssetModal({ onClose, onSubmit }: AddAssetModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'character' | 'background' | 'object' | 'ui'>('object');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    const newAsset: AssetPlan = {
      id: Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      type,
      description: description.trim(),
      status: 'pending'
    };

    onSubmit(newAsset);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-zinc-900">새 에셋 추가</h3>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">에셋 이름</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 전설의 검"
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">에셋 타입</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm bg-white"
              >
                <option value="character">캐릭터</option>
                <option value="background">배경</option>
                <option value="object">오브젝트</option>
                <option value="ui">UI</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">영문 프롬프트 묘사</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="예: A glowing legendary sword with a golden hilt and blue aura"
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm font-mono resize-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim() || !description.trim()}
            className="w-full py-3.5 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            추가하고 바로 생성하기
          </button>
        </form>
      </div>
    </div>
  );
}
