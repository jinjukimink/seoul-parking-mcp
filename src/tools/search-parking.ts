// src/tools/search-parking.ts
import { z } from 'zod';
import { searchParkingLots } from '../services/parking-api.js';
import { filterParkingLots, sortParkingLots } from '../utils/filters.js';
import type { Env, ParkingLot } from '../types/index.js';

export const searchParkingSchema = z.object({
  // 행정구역 기반 검색
  district: z.string().describe('구 이름 (예: 강남구, 마포구)'),
  dong: z.string().optional().describe('동 이름 (예: 역삼동, 서교동)'),

  // 필터/정렬
  available_only: z.boolean().default(false).describe('주차 가능한 곳만'),
  sort_by: z.enum(['price', 'capacity', 'availability'])
    .default('capacity')
    .describe('정렬 기준: price(가격순), capacity(규모순), availability(여유공간순)'),
  limit: z.number().default(10).describe('최대 결과 수 (기본 10개)'),
});

export async function searchParking(
  params: z.infer<typeof searchParkingSchema>,
  env: Env
) {
  const locationName = params.dong
    ? `${params.district} ${params.dong}`
    : params.district;

  // 서울시 API 호출
  const allParkingLots = await searchParkingLots(
    env.SEOUL_PARKING_INFO_KEY,
    env.SEOUL_PARKING_AVAIL_KEY,
    {
      district: params.district,
      dong: params.dong,
    }
  );

  // 필터링
  let results: ParkingLot[] = filterParkingLots(allParkingLots, {
    availableOnly: params.available_only
  });

  // 정렬
  results = sortParkingLots(results, params.sort_by);

  // 제한
  const limitedResults = results.slice(0, params.limit);

  // 응답 포맷팅
  return {
    summary: {
      searchLocation: locationName,
      totalFound: results.length,
      showing: limitedResults.length,
      criteria: {
        availableOnly: params.available_only,
        sortBy: params.sort_by
      }
    },
    parkingLots: limitedResults.map(lot => ({
      code: lot.code,
      name: lot.name,
      address: lot.address,
      availability: {
        available: lot.availableSpaces,
        total: lot.totalSpaces,
        status: getAvailabilityStatus(lot.availableSpaces, lot.totalSpaces)
      },
      rates: {
        base: `${lot.baseRate}원 / ${lot.baseTime}분`,
        add: lot.addRate ? `추가 ${lot.addRate}원 / ${lot.addTime}분` : undefined,
        dayMax: lot.dayMaxRate > 0 ? `1일 최대 ${lot.dayMaxRate.toLocaleString()}원` : undefined
      },
      operatingHours: lot.operatingHours,
      phone: lot.phone,
      type: lot.type
    }))
  };
}

function getAvailabilityStatus(available: number, total: number): string {
  if (total === 0) return '정보 없음';
  const ratio = available / total;
  if (ratio > 0.3) return '여유';
  if (ratio > 0.1) return '보통';
  if (available > 0) return '혼잡';
  return '만차';
}
