// src/tools/search-parking.ts
import { z } from 'zod';
import { resolveLocation } from '../services/geocoding';
import { searchParkingLots } from '../services/parking-api';
import { calculateDistance, formatDistance, estimateWalkingTime } from '../utils/distance';
import { filterParkingLots, sortParkingLots } from '../utils/filters';
import type { Env, ParkingLot } from '../types';

export const searchParkingSchema = z.object({
  // 옵션 1: 행정구역
  district: z.string().optional().describe('구 이름 (예: 강남구, 마포구)'),
  dong: z.string().optional().describe('동 이름 (예: 역삼동, 서교동)'),
  
  // 옵션 2: 랜드마크
  landmark: z.string().optional().describe('지하철역, 번화가, 관광지 등 (예: 강남역, 홍대, 코엑스)'),
  
  // 옵션 3: 직접 좌표
  lat: z.number().optional().describe('위도'),
  lng: z.number().optional().describe('경도'),
  
  // 필터/정렬
  radius: z.number().default(1).describe('검색 반경 (km, 기본 1km)'),
  available_only: z.boolean().default(false).describe('주차 가능한 곳만'),
  sort_by: z.enum(['distance', 'price', 'capacity', 'availability'])
    .default('distance')
    .describe('정렬 기준: distance(거리순), price(가격순), capacity(규모순), availability(여유공간순)'),
  limit: z.number().default(10).describe('최대 결과 수 (기본 10개)'),
});

export async function searchParking(
  params: z.infer<typeof searchParkingSchema>,
  env: Env
) {
  let baseCoord: { lat: number; lng: number } | null = null;
  let locationName = '';
  let derivedDistrict: string | undefined;
  
  // 우선순위: 좌표 > 랜드마크 > 행정구역
  if (params.lat && params.lng) {
    baseCoord = { lat: params.lat, lng: params.lng };
    locationName = `좌표 (${params.lat.toFixed(4)}, ${params.lng.toFixed(4)})`;
  } else if (params.landmark) {
    const resolved = await resolveLocation(params.landmark, env.KAKAO_API_KEY);
    baseCoord = { lat: resolved.lat, lng: resolved.lng };
    locationName = resolved.alias || params.landmark;
    derivedDistrict = resolved.district;
    
    // API 사용 여부 로깅
    if (resolved.source === 'api') {
      console.log(`[INFO] "${params.landmark}" → Kakao API 사용`);
    }
  } else if (params.district) {
    locationName = params.dong 
      ? `${params.district} ${params.dong}`
      : params.district;
  } else {
    throw new Error('검색 기준을 지정해주세요: landmark, district, 또는 lat/lng');
  }
  
  // 서울시 API 호출
  const allParkingLots = await searchParkingLots(
    env.SEOUL_PARKING_INFO_KEY,
    env.SEOUL_PARKING_AVAIL_KEY,
    {
      district: params.district ?? derivedDistrict,
      dong: params.dong,
    }
  );
  
  // 거리 계산 (좌표 기준 검색인 경우)
  let results: ParkingLot[] = allParkingLots;
  if (baseCoord) {
    results = allParkingLots.map(lot => ({
      ...lot,
      distance: lot.lat === 0 && lot.lng === 0
        ? undefined
        : calculateDistance(
            baseCoord!.lat,
            baseCoord!.lng,
            lot.lat,
            lot.lng
          )
    }));
    
    // 반경 필터링
    const hasDistance = results.some(lot => lot.distance !== undefined);
    if (hasDistance) {
      results = results.filter(lot => 
        lot.distance !== undefined && lot.distance <= params.radius
      );
    }
  }
  
  // 추가 필터링
  results = filterParkingLots(results, {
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
        radius: baseCoord ? `${params.radius}km` : undefined,
        availableOnly: params.available_only,
        sortBy: params.sort_by
      }
    },
    parkingLots: limitedResults.map(lot => ({
      name: lot.name,
      address: lot.address,
      distance: lot.distance ? formatDistance(lot.distance) : undefined,
      walkingTime: lot.distance ? estimateWalkingTime(lot.distance) : undefined,
      availability: {
        available: lot.availableSpaces,
        total: lot.totalSpaces,
        status: getAvailabilityStatus(lot.availableSpaces, lot.totalSpaces)
      },
      rates: {
        base: `${lot.baseRate}원 / ${lot.baseTime}분`,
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
