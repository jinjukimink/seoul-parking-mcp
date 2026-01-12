// src/services/geocoding.ts
import { LANDMARKS, normalizeLandmarkName } from '../data/landmarks';
import type { Coordinate } from '../types';

/**
 * 랜드마크 이름을 좌표로 변환
 * 1순위: 하드코딩된 랜드마크
 * 2순위: 카카오 로컬 API
 */
export async function resolveLocation(
  input: string,
  kakaoApiKey?: string
): Promise<Coordinate & { source: 'cache' | 'api' }> {
  
  // 입력값 정규화
  const normalized = normalizeLandmarkName(input);
  
  // 1단계: 직접 매칭
  if (LANDMARKS[normalized]) {
    return { ...LANDMARKS[normalized], source: 'cache' };
  }
  
  // 2단계: "역" 붙여서 재시도
  const withStation = normalized.includes('역') ? normalized : `${normalized}역`;
  if (LANDMARKS[withStation]) {
    return { ...LANDMARKS[withStation], source: 'cache' };
  }
  
  // 3단계: "역" 빼고 재시도
  const withoutStation = normalized.replace(/역$/, '');
  if (LANDMARKS[withoutStation]) {
    return { ...LANDMARKS[withoutStation], source: 'cache' };
  }
  
  // 4단계: 카카오 API 폴백
  if (!kakaoApiKey) {
    throw new Error(
      `"${input}" 위치를 찾을 수 없습니다. 주요 지하철역이나 번화가 이름을 입력해주세요.\n` +
      `예시: "강남역", "홍대", "코엑스"`
    );
  }
  
  try {
    const coord = await kakaoGeocode(input, kakaoApiKey);
    console.log(`Landmark "${input}" resolved via Kakao API`);
    return { ...coord, source: 'api' };
  } catch (error: any) {
    console.error(`Kakao API 오류:`, error.message);
    throw new Error(
      `"${input}" 위치를 찾을 수 없습니다.\n` +
      `지원하는 랜드마크 예시: "강남역", "홍대입구역", "코엑스", "여의도공원" 등`
    );
  }
}

/**
 * 카카오 로컬 API를 사용한 지오코딩
 */
async function kakaoGeocode(
  query: string,
  apiKey: string
): Promise<Coordinate> {
  const url = new URL('https://dapi.kakao.com/v2/local/search/keyword.json');
  url.searchParams.set('query', `서울 ${query}`);
  url.searchParams.set('size', '1');
  
  const response = await fetch(url.toString(), {
    headers: {
      'Authorization': `KakaoAK ${apiKey}`
    }
  });
  
  if (!response.ok) {
    throw new Error(`Kakao API error: ${response.status}`);
  }
  
  const data = await response.json() as { documents?: { x: string; y: string }[] };

  if (!data.documents || data.documents.length === 0) {
    throw new Error('검색 결과 없음');
  }

  const result = data.documents[0];

  return {
    lat: parseFloat(result.y),
    lng: parseFloat(result.x)
  };
}

/**
 * 지원하는 랜드마크 목록 반환
 */
export function getSupportedLandmarks(): string[] {
  return Object.keys(LANDMARKS);
}

/**
 * 랜드마크가 캐시에 있는지 확인
 */
export function isLandmarkCached(name: string): boolean {
  const normalized = normalizeLandmarkName(name);
  return normalized in LANDMARKS ||
         `${normalized}역` in LANDMARKS ||
         normalized.replace(/역$/, '') in LANDMARKS;
}
