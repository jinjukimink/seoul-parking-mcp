// src/tools/get-parking-detail.ts
import { z } from 'zod';
import { SeoulParkingAPI } from '../services/parking-api.js';
import type { Env } from '../types/index.js';

export const getParkingDetailSchema = z.object({
  parking_code: z.string().describe('주차장 코드 (검색 결과에서 확인)')
});

export async function getParkingDetail(
  params: z.infer<typeof getParkingDetailSchema>,
  env: Env
) {
  const api = new SeoulParkingAPI(env.SEOUL_PARKING_INFO_KEY, env.SEOUL_PARKING_AVAIL_KEY);
  const lots = await api.getParkingLotsWithStatus();
  
  const parking = lots.find(lot => lot.code === params.parking_code);
  
  if (!parking) {
    throw new Error(`주차장을 찾을 수 없습니다: ${params.parking_code}`);
  }
  
  return {
    basicInfo: {
      name: parking.name,
      code: parking.code,
      address: parking.address,
      phone: parking.phone,
      type: parking.type
    },
    location: {
      latitude: parking.lat,
      longitude: parking.lng,
      mapUrl: `https://map.kakao.com/link/map/${parking.name},${parking.lat},${parking.lng}`
    },
    availability: {
      available: parking.availableSpaces,
      total: parking.totalSpaces,
      occupancyRate: parking.totalSpaces > 0 
        ? `${Math.round((1 - parking.availableSpaces / parking.totalSpaces) * 100)}%`
        : '정보 없음'
    },
    rates: {
      baseRate: `${parking.baseRate}원`,
      baseTime: `${parking.baseTime}분`,
      ratePerMinute: `${Math.round(parking.baseRate / parking.baseTime)}원/분`,
      dayMaximum: parking.dayMaxRate > 0 
        ? `${parking.dayMaxRate.toLocaleString()}원`
        : '제한 없음'
    },
    operatingInfo: {
      hours: parking.operatingHours,
      is24Hours: parking.operatingHours.includes('24') || 
                 parking.operatingHours.includes('24시간')
    }
  };
}
