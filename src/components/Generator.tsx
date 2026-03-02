import React, { useEffect, useState, useRef } from 'react';
import { AssetPlan } from '../types';
import { generateAssetImage, generateAssetVariation } from '../services/gemini';
import { removeWhiteBackground } from '../utils/imageUtils';
import { VariationModal } from './VariationModal';
import { AddAssetModal } from './AddAssetModal';
import { Loader2, Download, CheckCircle2, AlertCircle, Image as ImageIcon, RefreshCw, Copy, Plus } from 'lucide-react';

interface GeneratorProps {
  plan: AssetPlan[];
  globalStyle: string;
  imageSize: "1K" | "2K" | "4K";
  onComplete: () => void;
}

export function Generator({ plan: initialPlan, globalStyle, imageSize, onComplete }: GeneratorProps) {
  const [assets, setAssets] = useState<AssetPlan[]>(initialPlan);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());
  const [variationAsset, setVariationAsset] = useState<AssetPlan | null>(null);
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      startGeneration();
    }
  }, []);

  const generateSingleAsset = async (asset: AssetPlan) => {
    setGeneratingIds(prev => new Set(prev).add(asset.id));
    setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, status: 'generating' } : a));

    try {
      let imageUrl = await generateAssetImage(asset, globalStyle, imageSize);
      
      // Remove white background for characters, objects, and UI
      if (asset.type !== 'background') {
        imageUrl = await removeWhiteBackground(imageUrl);
      }

      setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, status: 'done', imageUrl } : a));
    } catch (error) {
      console.error(`Failed to generate image for ${asset.name}:`, error);
      setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, status: 'error' } : a));
    } finally {
      setGeneratingIds(prev => {
        const next = new Set(prev);
        next.delete(asset.id);
        return next;
      });
    }
  };

  const handleVariationSubmit = async (type: 'sprite' | 'variation', count: number) => {
    if (!variationAsset) return;
    
    const sourceAsset = variationAsset;
    setVariationAsset(null); // Close modal

    const newAsset: AssetPlan = {
      id: Math.random().toString(36).substring(2, 9),
      name: `${sourceAsset.name} (${type === 'sprite' ? '스프라이트' : '베리에이션'})`,
      type: sourceAsset.type,
      description: sourceAsset.description,
      status: 'generating'
    };

    // Add to list at the top
    setAssets(prev => [newAsset, ...prev]);
    setGeneratingIds(prev => new Set(prev).add(newAsset.id));

    try {
      let imageUrl = await generateAssetVariation(sourceAsset, globalStyle, imageSize, type, count);
      
      if (newAsset.type !== 'background') {
        imageUrl = await removeWhiteBackground(imageUrl);
      }

      setAssets(prev => prev.map(a => a.id === newAsset.id ? { ...a, status: 'done', imageUrl } : a));
    } catch (error) {
      console.error(`Failed to generate variation for ${newAsset.name}:`, error);
      setAssets(prev => prev.map(a => a.id === newAsset.id ? { ...a, status: 'error' } : a));
    } finally {
      setGeneratingIds(prev => {
        const next = new Set(prev);
        next.delete(newAsset.id);
        return next;
      });
    }
  };

  const handleAddAssetSubmit = (newAsset: AssetPlan) => {
    setIsAddingAsset(false);
    setAssets(prev => [newAsset, ...prev]);
    generateSingleAsset(newAsset);
  };

  const startGeneration = async () => {
    setIsGenerating(true);
    
    const pendingAssets = assets.filter(a => a.status !== 'done');
    
    // Generate sequentially to avoid rate limits
    for (const asset of pendingAssets) {
      await generateSingleAsset(asset);
    }

    setIsGenerating(false);
  };

  const handleRegenerate = (asset: AssetPlan) => {
    if (generatingIds.has(asset.id)) return;
    generateSingleAsset(asset);
  };

  const handleDownload = (asset: AssetPlan) => {
    if (!asset.imageUrl) return;
    
    const a = document.createElement('a');
    a.href = asset.imageUrl;
    // Create a safe filename
    const safeName = asset.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    a.download = `${safeName}_${asset.type}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAll = () => {
    assets.filter(a => a.status === 'done').forEach(asset => {
      handleDownload(asset);
    });
  };

  const retryFailed = () => {
    const failedAssets = assets.filter(a => a.status === 'error');
    failedAssets.forEach(asset => generateSingleAsset(asset));
  };

  const completedCount = assets.filter(a => a.status === 'done').length;
  const errorCount = assets.filter(a => a.status === 'error').length;
  const isAllDone = completedCount + errorCount === assets.length;

  return (
    <div className="max-w-6xl mx-auto">
      {variationAsset && (
        <VariationModal 
          asset={variationAsset} 
          onClose={() => setVariationAsset(null)} 
          onSubmit={handleVariationSubmit} 
        />
      )}

      {isAddingAsset && (
        <AddAssetModal 
          onClose={() => setIsAddingAsset(false)} 
          onSubmit={handleAddAssetSubmit} 
        />
      )}

      <div className="mb-8 flex items-center justify-between bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900 mb-2">에셋 생성 중</h2>
          <p className="text-zinc-500">
            총 {assets.length}개의 에셋 중 {completedCount}개 완료
            {errorCount > 0 && <span className="text-red-500 ml-2">({errorCount}개 실패)</span>}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsAddingAsset(true)}
            className="px-4 py-2 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 transition-colors flex items-center gap-2 font-medium"
          >
            <Plus className="w-4 h-4" />
            새 에셋 추가
          </button>
          {errorCount > 0 && generatingIds.size === 0 && (
            <button
              onClick={retryFailed}
              className="px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
            >
              실패한 항목 재시도
            </button>
          )}
          <button
            onClick={handleDownloadAll}
            disabled={completedCount === 0}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 disabled:bg-zinc-300 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            완료된 에셋 모두 다운로드
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((asset) => {
          const isAssetGenerating = generatingIds.has(asset.id);
          
          return (
            <div key={asset.id} className="bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow group">
              <div className={`aspect-square relative flex items-center justify-center p-4 ${asset.type !== 'background' ? 'bg-checkerboard' : 'bg-zinc-100'}`}>
                {asset.status === 'done' && asset.imageUrl && !isAssetGenerating ? (
                  <img 
                    src={asset.imageUrl} 
                    alt={asset.name} 
                    className="w-full h-full object-contain drop-shadow-md"
                    referrerPolicy="no-referrer"
                  />
                ) : isAssetGenerating ? (
                  <div className="flex flex-col items-center text-zinc-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-2 text-emerald-500" />
                    <span className="text-sm font-medium">생성 중...</span>
                  </div>
                ) : asset.status === 'error' ? (
                  <div className="flex flex-col items-center text-red-400">
                    <AlertCircle className="w-8 h-8 mb-2" />
                    <span className="text-sm font-medium">생성 실패</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-zinc-300">
                    <ImageIcon className="w-8 h-8 mb-2" />
                    <span className="text-sm font-medium">대기 중</span>
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-3 right-3 flex gap-2">
                  {asset.status === 'done' && !isAssetGenerating && (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 bg-white rounded-full shadow-sm" />
                  )}
                </div>
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-zinc-900 truncate pr-2">{asset.name}</h3>
                  <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider bg-zinc-100 px-2 py-1 rounded">
                    {asset.type}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 font-mono line-clamp-2 mb-4 flex-1">
                  {asset.description}
                </p>
                
                <div className="flex gap-2 mb-2">
                  <button
                    onClick={() => handleRegenerate(asset)}
                    disabled={isAssetGenerating}
                    className="flex-1 py-2 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isAssetGenerating ? 'animate-spin' : ''}`} />
                    다시 생성
                  </button>
                  <button
                    onClick={() => setVariationAsset(asset)}
                    disabled={asset.status !== 'done' || isAssetGenerating}
                    className="flex-1 py-2 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    베리에이션
                  </button>
                </div>
                <button
                  onClick={() => handleDownload(asset)}
                  disabled={asset.status !== 'done' || isAssetGenerating}
                  className="w-full py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  다운로드
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
