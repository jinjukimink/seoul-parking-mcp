// src/tools/recommend-parking.ts
import { z } from 'zod';
import { searchParking, searchParkingSchema } from './search-parking';
import type { Env } from '../types';

export const recommendParkingSchema = z.object({
  landmark: z.string().optional().describe('랜드마크 이름 (예: 강남역, 홍대)'),
  lat: z.number().optional().describe('위도'),
  lng: z.number().optional().describe('경도'),
  radius: z.number().default(1).describe('검색 반경 (km, 기본 1km)'),
  count: z.number().default(3).describe('각 기준별 추천 개수 (기본 3개)')
});

export async function recommendParking(
  params: z.infer<typeof recommendParkingSchema>,
  env: Env
) {
  const baseParams = {
    landmark: params.landmark,
    lat: params.lat,
    lng: params.lng,
    radius: params.radius,
    limit: params.count,
    available_only: false
  };
  
  // 세 가지 기준으로 검색
  const [byPrice, byCapacity, byDistance] = await Promise.all([
    searchParking({ ...baseParams, sort_by: 'price' as const }, env),
    searchParking({ ...baseParams, sort_by: 'capacity' as const }, env),
    searchParking({ ...baseParams, sort_by: 'distance' as const }, env)
  ]);
  
  return {
    location: byPrice.summary.searchLocation,
    recommendations: {
      byPrice: {
        title: '💰 가격이 저렴한 주차장',
        description: '기본 요금이 가장 저렴한 순서입니다',
        parkingLots: byPrice.parkingLots
      },
      byCapacity: {
        title: '🅿️ 규모가 큰 주차장',
        description: '주차 공간이 가장 많은 순서입니다',
        parkingLots: byCapacity.parkingLots
      },
      byDistance: {
        title: '📍 가까운 주차장',
        description: '현재 위치에서 가장 가까운 순서입니다',
        parkingLots: byDistance.parkingLots
      }
    }
  };
}
