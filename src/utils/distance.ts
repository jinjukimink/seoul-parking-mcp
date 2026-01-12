// src/utils/distance.ts

/**
 * Haversine 공식을 사용한 두 지점 간 거리 계산 (km)
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // 지구 반지름 (km)
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) *
    Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * 거리를 사람이 읽기 쉬운 형태로 변환
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

/**
 * 도보 시간 추정 (평균 시속 4km 기준)
 */
export function estimateWalkingTime(km: number): string {
  const minutes = Math.round((km / 4) * 60);
  if (minutes < 1) {
    return "1분 미만";
  }
  return `도보 ${minutes}분`;
}
