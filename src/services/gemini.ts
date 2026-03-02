import { GoogleGenAI, Type } from "@google/genai";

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

export interface GameDesignDocument {
  title: string;
  synopsis: string;
  worldSetting: string;
  mainCharacters: string;
  coreMechanics: string;
}

const getAi = () => {
  // Use API_KEY from the selection dialog, fallback to GEMINI_API_KEY
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({ apiKey });
};

// Helper function to fallback to Flash model on failure (e.g., 503 High Demand)
async function generateWithFallback(ai: any, params: any) {
  try {
    return await ai.models.generateContent(params);
  } catch (error: any) {
    console.warn("Primary model failed (possibly 503), falling back to Flash:", error);
    return await ai.models.generateContent({
      ...params,
      model: "gemini-3-flash-preview"
    });
  }
}

export async function generateGameDesign(concept: string): Promise<GameDesignDocument> {
  const ai = getAi();
  
  const prompt = `사용자가 다음 컨셉의 게임을 기획하고 있습니다: "${concept}"

이 게임을 위한 상세한 게임 기획서(Game Design Document) 초안을 작성해주세요.
다음 항목들을 포함해야 합니다:
1. title: 게임의 가제 (어울리는 멋진 이름)
2. synopsis: 게임의 전체적인 스토리와 시놉시스
3. worldSetting: 세계관, 시대적 배경, 주요 장소 등
4. mainCharacters: 주인공 및 주요 등장인물의 설정 (외형, 성격, 특징 등)
5. coreMechanics: 게임의 핵심 플레이 방식 및 특징

반드시 JSON 형태로 응답해주세요.`;

  const config = {
    responseMimeType: "application/json" as const,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "게임 타이틀 (가제)" },
        synopsis: { type: Type.STRING, description: "스토리 및 시놉시스" },
        worldSetting: { type: Type.STRING, description: "세계관 및 배경 설정" },
        mainCharacters: { type: Type.STRING, description: "주요 캐릭터 설정" },
        coreMechanics: { type: Type.STRING, description: "핵심 메커니즘 및 플레이 방식" }
      },
      required: ["title", "synopsis", "worldSetting", "mainCharacters", "coreMechanics"]
    }
  };

  const response = await generateWithFallback(ai, {
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config
  });

  return JSON.parse(response.text || "{}") as GameDesignDocument;
}

export async function generateAssetPlan(design: GameDesignDocument): Promise<{ plan: AssetPlan[], style: string }> {
  const ai = getAi();
  
  const prompt = `다음은 개발 중인 게임의 기획서입니다:
제목: ${design.title}
시놉시스: ${design.synopsis}
세계관: ${design.worldSetting}
주요 캐릭터: ${design.mainCharacters}
핵심 메커니즘: ${design.coreMechanics}
    
이 기획서를 바탕으로 게임에 필요한 에셋(캐릭터, 배경, 오브젝트, UI 등) 리스트를 기획해주세요.
또한, 모든 에셋이 일관된 아트 스타일을 가질 수 있도록, 이미지 생성 프롬프트에 공통으로 들어갈 '글로벌 아트 스타일' 프롬프트(영문)를 하나 작성해주세요. (예: "pixel art, 16-bit, vibrant colors, flat shading" 또는 "dark fantasy, hand-drawn, watercolor style, gloomy atmosphere")

반드시 JSON 형태로 응답해주세요.`;

  const config = {
    responseMimeType: "application/json" as const,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        style: {
          type: Type.STRING,
          description: "The global art style prompt in English to be appended to all image generations for consistency."
        },
        assets: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "에셋 이름 (예: 주인공 전사, 포션, 어두운 숲 배경)" },
              type: { type: Type.STRING, description: "character, background, object, ui 중 하나" },
              description: { type: Type.STRING, description: "해당 에셋의 구체적인 외형 묘사 (영문 프롬프트용으로 상세하게 작성)" }
            },
            required: ["name", "type", "description"]
          }
        }
      },
      required: ["style", "assets"]
    }
  };

  const response = await generateWithFallback(ai, {
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config
  });

  const result = JSON.parse(response.text || "{}");
  
  const plan: AssetPlan[] = (result.assets || []).map((asset: any) => ({
    id: Math.random().toString(36).substring(2, 9),
    name: asset.name,
    type: asset.type as any,
    description: asset.description,
    status: 'pending'
  }));

  return { plan, style: result.style || "2d game art" };
}

export async function generateRandomConcept(): Promise<string> {
  const ai = getAi();
  
  const response = await generateWithFallback(ai, {
    model: "gemini-3.1-pro-preview",
    contents: "대중적이고 친숙한 2D 모바일/인디 게임 컨셉을 3~4문장으로 작성해주세요. 머지(Merge) 게임, 타이쿤, 육성 시뮬레이션, 방치형 RPG 등 사람들이 쉽게 접근할 수 있는 인기 장르를 기반으로 하되, 기존 게임들과는 '살짝 다른 독특한 한 꼬집(Twist)'이 들어가야 합니다. 게임 장르, 주인공의 매력적인 외형, 배경의 분위기가 잘 드러나게 작성해주세요.",
  });

  return response.text || "";
}

export async function generateAssetImage(asset: AssetPlan, globalStyle: string, imageSize: "1K" | "2K" | "4K"): Promise<string> {
  const ai = getAi();
  
  let prompt = `${asset.description}, ${globalStyle}`;
  
  // Add specific instructions based on asset type for Unity readiness
  if (asset.type === 'character' || asset.type === 'object') {
    prompt += ", isolated on a pure white background, single representative image, clear silhouette, 2d game asset";
  } else if (asset.type === 'ui') {
    prompt += ", game UI element, isolated on a pure white background, flat design, clean edges";
  } else if (asset.type === 'background') {
    prompt += ", 2d game background, seamless tiling, side scrolling view or isometric view depending on style";
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: asset.type === 'background' ? "16:9" : "1:1",
        imageSize: imageSize
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate image");
}

export async function generateAssetVariation(
  originalAsset: AssetPlan,
  globalStyle: string,
  imageSize: "1K" | "2K" | "4K",
  variationType: 'sprite' | 'variation',
  count: number
): Promise<string> {
  const ai = getAi();
  
  let promptModifier = "";
  if (variationType === 'sprite') {
    promptModifier = "Use the provided image as a reference. Create a 2D game sprite sheet for this exact character, including idle, walk, and action animation frames. Arranged in a grid on a pure white background. Keep the exact same character design and art style.";
  } else {
    promptModifier = `Use the provided image as a reference. Create ${count} different design variations of this asset in a single image, arranged side by side on a pure white background. Keep the same art style but change details like color, shape, or equipment.`;
  }

  const prompt = `${originalAsset.description}, ${globalStyle}. ${promptModifier}`;

  if (!originalAsset.imageUrl) throw new Error("Original image is missing");
  
  const base64Data = originalAsset.imageUrl.split(',')[1];
  const mimeType = originalAsset.imageUrl.split(';')[0].split(':')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        },
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9", // Wider aspect ratio is better for sprite sheets and multiple variations
        imageSize: imageSize
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate variation image");
}
