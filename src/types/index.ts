// src/types/index.ts

export interface Coordinate {
  lat: number;
  lng: number;
  district?: string;
  alias?: string;
}

export interface ParkingLot {
  code: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  totalSpaces: number;
  availableSpaces: number;
  baseRate: number;
  baseTime: number;
  dayMaxRate: number;
  operatingHours: string;
  phone?: string;
  type: '노외' | '노상';
  distance?: number;
}

export interface SearchParams {
  district?: string;
  dong?: string;
  landmark?: string;
  lat?: number;
  lng?: number;
  radius?: number;
  available_only?: boolean;
  sort_by?: 'distance' | 'price' | 'capacity' | 'availability';
  limit?: number;
}

export interface Env {
  SEOUL_PARKING_INFO_KEY: string;   // 공영주차장 안내정보 API
  SEOUL_PARKING_AVAIL_KEY: string;  // 실시간 주차대수 API
  KAKAO_API_KEY?: string;
}
