// src/tools/recommend-parking.ts
import { z } from 'zod';
import { searchParking } from './search-parking.js';
import type { Env } from '../types/index.js';

export const recommendParkingSchema = z.object({
  district: z.string().describe('구 이름 (예: 강남구, 마포구)'),
  dong: z.string().optional().describe('동 이름 (예: 역삼동, 서교동)'),
  count: z.number().default(3).describe('각 기준별 추천 개수 (기본 3개)')
});

export async function recommendParking(
  params: z.infer<typeof recommendParkingSchema>,
  env: Env
) {
  const baseParams = {
    district: params.district,
    dong: params.dong,
    limit: params.count,
    available_only: false
  };

  // 세 가지 기준으로 검색
  const [byPrice, byCapacity, byAvailability] = await Promise.all([
    searchParking({ ...baseParams, sort_by: 'price' as const }, env),
    searchParking({ ...baseParams, sort_by: 'capacity' as const }, env),
    searchParking({ ...baseParams, sort_by: 'availability' as const }, env)
  ]);

  return {
    location: byPrice.summary.searchLocation,
    recommendations: {
      byPrice: {
        title: '가격이 저렴한 주차장',
        description: '기본 요금이 가장 저렴한 순서입니다',
        parkingLots: byPrice.parkingLots
      },
      byCapacity: {
        title: '규모가 큰 주차장',
        description: '주차 공간이 가장 많은 순서입니다',
        parkingLots: byCapacity.parkingLots
      },
      byAvailability: {
        title: '여유 공간이 많은 주차장',
        description: '현재 주차 가능한 공간이 가장 많은 순서입니다',
        parkingLots: byAvailability.parkingLots
      }
    }
  };
}
