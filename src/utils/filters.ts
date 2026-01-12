// src/utils/filters.ts
import type { ParkingLot } from '../types';

/**
 * 주차장 목록 필터링
 */
export function filterParkingLots(
  lots: ParkingLot[],
  options: {
    district?: string;
    dong?: string;
    availableOnly?: boolean;
    maxDistance?: number;
  }
): ParkingLot[] {
  let filtered = lots;
  
  // 구 필터링
  if (options.district) {
    filtered = filtered.filter(lot =>
      lot.address.includes(options.district!)
    );
  }
  
  // 동 필터링
  if (options.dong) {
    filtered = filtered.filter(lot =>
      lot.address.includes(options.dong!)
    );
  }
  
  // 주차 가능 여부 필터링
  if (options.availableOnly) {
    filtered = filtered.filter(lot => lot.availableSpaces > 0);
  }
  
  // 거리 필터링
  if (options.maxDistance !== undefined) {
    filtered = filtered.filter(lot =>
      lot.distance !== undefined && lot.distance <= options.maxDistance!
    );
  }
  
  return filtered;
}

/**
 * 주차장 목록 정렬
 */
export function sortParkingLots(
  lots: ParkingLot[],
  sortBy: 'distance' | 'price' | 'capacity' | 'availability'
): ParkingLot[] {
  const sorted = [...lots];
  
  switch (sortBy) {
    case 'distance':
      sorted.sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
      break;
    case 'price':
      sorted.sort((a, b) => a.baseRate - b.baseRate);
      break;
    case 'capacity':
      sorted.sort((a, b) => b.totalSpaces - a.totalSpaces);
      break;
    case 'availability':
      sorted.sort((a, b) => b.availableSpaces - a.availableSpaces);
      break;
  }
  
  return sorted;
}

/**
 * 운영 중 여부 확인
 */
export function isOperating(operatingHours: string): boolean {
  // "24시간" 운영
  if (operatingHours.includes('24') || operatingHours.includes('24시간')) {
    return true;
  }
  
  // 시간 파싱이 복잡하므로 일단 true 반환
  // TODO: 실제 시간 파싱 로직 구현
  return true;
}
