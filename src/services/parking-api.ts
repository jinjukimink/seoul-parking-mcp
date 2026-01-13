// src/services/parking-api.ts
import type { ParkingLot } from '../types/index.js';

/**
 * 서울시 공영주차장 API 클라이언트
 * - 기본 정보: GetParkInfo (3,888개 주차장)
 * - 실시간 현황: GetParkingInfo (180개 시영주차장)
 */
export class SeoulParkingAPI {
  private parkingInfoKey: string;   // 공영주차장 안내정보 API 키 (GetParkInfo)
  private parkingAvailKey: string;  // 실시간 주차대수 API 키 (GetParkingInfo)
  private baseUrl = 'http://openapi.seoul.go.kr:8088';

  constructor(parkingInfoKey: string, parkingAvailKey: string) {
    this.parkingInfoKey = parkingInfoKey;
    this.parkingAvailKey = parkingAvailKey;
  }

  /**
   * 공영주차장 안내 정보 조회 (GetParkInfo)
   * 전체 데이터를 페이징으로 가져옴
   */
  async getParkingLots(): Promise<ParkingLot[]> {
    const allLots: ParkingLot[] = [];
    const pageSize = 1000;
    let startIndex = 1;

    try {
      // 첫 페이지 조회
      const firstEndpoint = `${this.baseUrl}/${this.parkingInfoKey}/json/GetParkInfo/${startIndex}/${pageSize}/`;
      const firstResponse = await fetch(firstEndpoint);
      const firstData = await firstResponse.json() as any;

      if (!firstData.GetParkInfo?.row) {
        console.warn('서울시 주차장 데이터를 가져올 수 없습니다', firstData);
        return [];
      }

      const totalCount = firstData.GetParkInfo.list_total_count || 0;
      allLots.push(...firstData.GetParkInfo.row.map((item: any) => this.mapToParkingLot(item)));

      // 나머지 페이지 조회
      while (allLots.length < totalCount) {
        startIndex += pageSize;
        const endpoint = `${this.baseUrl}/${this.parkingInfoKey}/json/GetParkInfo/${startIndex}/${startIndex + pageSize - 1}/`;
        const response = await fetch(endpoint);
        const data = await response.json() as any;

        if (!data.GetParkInfo?.row) break;
        allLots.push(...data.GetParkInfo.row.map((item: any) => this.mapToParkingLot(item)));
      }

      // 중복 제거 (주소 + 주차면수 기준)
      return this.deduplicateLots(allLots);
    } catch (error) {
      console.error('서울시 API 호출 실패:', error);
      return this.deduplicateLots(allLots);
    }
  }

  /**
   * 중복 주차장 제거 (주소 + 주차면수 기준)
   */
  private deduplicateLots(lots: ParkingLot[]): ParkingLot[] {
    const seen = new Map<string, ParkingLot>();

    for (const lot of lots) {
      const key = `${lot.address}_${lot.totalSpaces}`;
      if (!seen.has(key)) {
        seen.set(key, lot);
      }
    }

    return Array.from(seen.values());
  }

  /**
   * 실시간 주차 현황 조회 (GetParkingInfo - 시영주차장 180개)
   */
  async getRealtimeStatus(): Promise<Map<string, { available: number; total: number }>> {
    const endpoint = `${this.baseUrl}/${this.parkingAvailKey}/json/GetParkingInfo/1/1000/`;
    const statusMap = new Map<string, { available: number; total: number }>();

    try {
      const response = await fetch(endpoint);
      const data = await response.json() as any;

      if (!data.GetParkingInfo?.row) {
        return statusMap;
      }

      data.GetParkingInfo.row.forEach((item: any) => {
        const total = parseInt(item.TPKCT) || 0;
        const currentParked = parseInt(item.NOW_PRK_VHCL_CNT) || 0;
        const available = Math.max(0, total - currentParked);

        statusMap.set(item.PKLT_CD, { available, total });
      });
    } catch (error) {
      console.error('실시간 현황 조회 실패:', error);
    }

    return statusMap;
  }

  /**
   * 주차장 정보 + 실시간 현황 통합 조회
   * 실시간 데이터가 있는 주차장만 덮어씌움
   */
  async getParkingLotsWithStatus(): Promise<ParkingLot[]> {
    const [lots, statusMap] = await Promise.all([
      this.getParkingLots(),
      this.getRealtimeStatus()
    ]);

    return lots.map(lot => {
      const status = statusMap.get(lot.code);
      if (status) {
        return { ...lot, totalSpaces: status.total, availableSpaces: status.available };
      }
      return lot;
    });
  }

  /**
   * API 응답을 ParkingLot 타입으로 변환
   * GetParkInfo API 필드명 기준
   */
  private mapToParkingLot(item: any): ParkingLot {
    const total = parseInt(item.TPKCT) || 0;

    return {
      code: item.PKLT_CD || '',
      name: item.PKLT_NM || '이름 없음',
      address: item.ADDR || '',
      lat: parseFloat(item.LAT) || 0,
      lng: parseFloat(item.LOT) || 0,
      totalSpaces: total,
      availableSpaces: total, // 실시간 데이터로 덮어씌워짐
      baseRate: parseInt(item.PRK_CRG) || 0,
      baseTime: parseInt(item.PRK_HM) || 5,
      addRate: parseInt(item.ADD_CRG) || 0,
      addTime: parseInt(item.ADD_UNIT_TM_MNT) || 5,
      dayMaxRate: parseInt(item.DLY_MAX_CRG) || 0,
      operatingHours: `평일 ${item.WD_OPER_BGNG_TM || '0000'}-${item.WD_OPER_END_TM || '2400'}`,
      phone: item.TELNO || undefined,
      type: item.PKLT_KND_NM || '노외'
    };
  }
}

/**
 * 주차장 검색 (구, 동 기반)
 */
export async function searchParkingLots(
  parkingInfoKey: string,
  parkingAvailKey: string,
  options: {
    district?: string;
    dong?: string;
  }
): Promise<ParkingLot[]> {
  const api = new SeoulParkingAPI(parkingInfoKey, parkingAvailKey);
  const lots = await api.getParkingLotsWithStatus();
  
  let filtered = lots;
  
  if (options.district) {
    filtered = filtered.filter(lot => lot.address.includes(options.district!));
  }
  
  if (options.dong) {
    filtered = filtered.filter(lot => lot.address.includes(options.dong!));
  }
  
  return filtered;
}
