// src/data/landmarks.ts
import type { Coordinate } from '../types';

/**
 * 주요 랜드마크 좌표 데이터
 * - 자주 사용되는 30~50개 장소만 하드코딩
 * - 나머지는 카카오 로컬 API로 동적 검색
 */
export const LANDMARKS: Record<string, Coordinate> = {
  // === 2호선 주요역 ===
  "강남역": { lat: 37.4979, lng: 127.0276, district: "강남구" },
  "홍대입구역": { lat: 37.5563, lng: 126.9236, district: "마포구" },
  "신촌역": { lat: 37.5559, lng: 126.9364, district: "서대문구" },
  "잠실역": { lat: 37.5133, lng: 127.1000, district: "송파구" },
  "선릉역": { lat: 37.5045, lng: 127.0489, district: "강남구" },
  "삼성역": { lat: 37.5087, lng: 127.0633, district: "강남구" },
  "역삼역": { lat: 37.5004, lng: 127.0365, district: "강남구" },
  "서울대입구역": { lat: 37.4813, lng: 126.9527, district: "관악구" },
  "신림역": { lat: 37.4843, lng: 126.9296, district: "관악구" },
  "구로디지털단지역": { lat: 37.4854, lng: 126.9014, district: "구로구" },
  "신도림역": { lat: 37.5086, lng: 126.8913, district: "구로구" },
  "문래역": { lat: 37.5176, lng: 126.8951, district: "영등포구" },
  "영등포구청역": { lat: 37.5244, lng: 126.8960, district: "영등포구" },
  "당산역": { lat: 37.5346, lng: 126.9024, district: "영등포구" },
  "합정역": { lat: 37.5496, lng: 126.9138, district: "마포구" },
  
  // === 1호선 주요역 ===
  "서울역": { lat: 37.5547, lng: 126.9707, district: "중구" },
  "시청역": { lat: 37.5663, lng: 126.9779, district: "중구" },
  "종각역": { lat: 37.5697, lng: 126.9826, district: "종로구" },
  "종로3가역": { lat: 37.5711, lng: 126.9915, district: "종로구" },
  "동대문역": { lat: 37.5710, lng: 127.0095, district: "중구" },
  
  // === 3호선 주요역 ===
  "고속터미널역": { lat: 37.5047, lng: 127.0045, district: "서초구" },
  "교대역": { lat: 37.4934, lng: 127.0143, district: "서초구" },
  "남부터미널역": { lat: 37.4764, lng: 127.0034, district: "서초구" },
  "양재역": { lat: 37.4844, lng: 127.0343, district: "서초구" },
  "압구정역": { lat: 37.5273, lng: 127.0281, district: "강남구" },
  "신사역": { lat: 37.5163, lng: 127.0205, district: "강남구" },
  
  // === 4호선 주요역 ===
  "사당역": { lat: 37.4764, lng: 126.9816, district: "동작구" },
  "총신대입구역": { lat: 37.4863, lng: 126.9825, district: "동작구" },
  "동작역": { lat: 37.5030, lng: 126.9795, district: "동작구" },
  "이촌역": { lat: 37.5223, lng: 126.9676, district: "용산구" },
  "명동역": { lat: 37.5636, lng: 126.9865, district: "중구" },
  
  // === 5호선 주요역 ===
  "여의도역": { lat: 37.5219, lng: 126.9245, district: "영등포구" },
  "여의나루역": { lat: 37.5271, lng: 126.9344, district: "영등포구" },
  "마포역": { lat: 37.5395, lng: 126.9481, district: "마포구" },
  "공덕역": { lat: 37.5444, lng: 126.9514, district: "마포구" },
  "광화문역": { lat: 37.5720, lng: 126.9769, district: "종로구" },
  
  // === 7호선 주요역 ===
  "건대입구역": { lat: 37.5403, lng: 127.0698, district: "광진구" },
  "뚝섬유원지역": { lat: 37.5304, lng: 127.0667, district: "광진구" },
  "청담역": { lat: 37.5197, lng: 127.0556, district: "강남구" },
  "강남구청역": { lat: 37.5172, lng: 127.0416, district: "강남구" },
  
  // === 9호선 주요역 ===
  "김포공항역": { lat: 37.5621, lng: 126.8016, district: "강서구" },
  "노량진역": { lat: 37.5141, lng: 126.9426, district: "동작구" },
  "신논현역": { lat: 37.5045, lng: 127.0254, district: "강남구" },
  "선정릉역": { lat: 37.5044, lng: 127.0489, district: "강남구" },
  
  // === 주요 번화가 (약칭) ===
  "홍대": { lat: 37.5563, lng: 126.9236, district: "마포구", alias: "홍대입구역" },
  "강남": { lat: 37.4979, lng: 127.0276, district: "강남구", alias: "강남역" },
  "신촌": { lat: 37.5559, lng: 126.9364, district: "서대문구", alias: "신촌역" },
  "명동": { lat: 37.5636, lng: 126.9865, district: "중구", alias: "명동역" },
  "이태원": { lat: 37.5344, lng: 126.9945, district: "용산구", alias: "이태원역" },
  "건대": { lat: 37.5403, lng: 127.0698, district: "광진구", alias: "건대입구역" },
  "잠실": { lat: 37.5133, lng: 127.1000, district: "송파구", alias: "잠실역" },
  
  // === 주요 시설/관광지 ===
  "코엑스": { lat: 37.5115, lng: 127.0595, district: "강남구" },
  "롯데월드": { lat: 37.5111, lng: 127.0981, district: "송파구" },
  "여의도공원": { lat: 37.5284, lng: 126.9239, district: "영등포구" },
  "남산타워": { lat: 37.5512, lng: 126.9882, district: "중구" },
  "경복궁": { lat: 37.5796, lng: 126.9770, district: "종로구" },
  "덕수궁": { lat: 37.5658, lng: 126.9751, district: "중구" },
  "창덕궁": { lat: 37.5794, lng: 126.9910, district: "종로구" },
  "북촌한옥마을": { lat: 37.5821, lng: 126.9837, district: "종로구" },
  "인사동": { lat: 37.5742, lng: 126.9856, district: "종로구" },
  
  // === 주요 대학 ===
  "서울대학교": { lat: 37.4601, lng: 126.9520, district: "관악구" },
  "연세대학교": { lat: 37.5665, lng: 126.9388, district: "서대문구" },
  "고려대학교": { lat: 37.5852, lng: 127.0257, district: "성북구" },
  "홍익대학교": { lat: 37.5509, lng: 126.9223, district: "마포구" },
  "이화여자대학교": { lat: 37.5618, lng: 126.9465, district: "서대문구" },
  "건국대학교": { lat: 37.5419, lng: 127.0784, district: "광진구" },
  "성균관대학교": { lat: 37.5847, lng: 126.9932, district: "종로구" },
  
  // === 업무 지구 ===
  "여의도": { lat: 37.5219, lng: 126.9245, district: "영등포구", alias: "여의도역" },
  "광화문": { lat: 37.5720, lng: 126.9769, district: "종로구", alias: "광화문역" },
  "을지로": { lat: 37.5662, lng: 126.9915, district: "중구", alias: "을지로3가역" },
  "종로": { lat: 37.5711, lng: 126.9915, district: "종로구", alias: "종로3가역" },
  "테헤란로": { lat: 37.5004, lng: 127.0365, district: "강남구", alias: "역삼역" },
};

/**
 * 랜드마크 이름 정규화
 * "강남역역", "홍대입구", "홍익대" 등 다양한 입력을 표준화
 */
export function normalizeLandmarkName(input: string): string {
  let normalized = input.trim();
  
  // "역역" 중복 제거
  normalized = normalized.replace(/역역$/, '역');
  
  // 일부 약칭 처리
  const shortcuts: Record<string, string> = {
    "홍입": "홍대입구역",
    "선정": "선정릉역",
    "건입": "건대입구역",
  };
  
  if (shortcuts[normalized]) {
    return shortcuts[normalized];
  }
  
  return normalized;
}
