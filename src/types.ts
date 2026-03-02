export interface AssetPlan {
  id: string;
  name: string;
  type: 'character' | 'background' | 'object' | 'ui';
  description: string;
  status: 'pending' | 'generating' | 'done' | 'error';
  imageUrl?: string;
}

export interface GameConcept {
  concept: string;
  style: string;
}
