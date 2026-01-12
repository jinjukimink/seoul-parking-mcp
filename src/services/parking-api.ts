// src/services/parking-api.ts
import type { ParkingLot } from '../types';

/**
 * 서울시 공영주차장 API 클라이언트
 */
export class SeoulParkingAPI {
  private parkingInfoKey: string;   // 공영주차장 안내정보 API 키
  private parkingAvailKey: string;  // 실시간 주차대수 API 키
  private baseUrl = 'http://openapi.seoul.go.kr:8088';

  constructor(parkingInfoKey: string, parkingAvailKey: string) {
    this.parkingInfoKey = parkingInfoKey;
    this.parkingAvailKey = parkingAvailKey;
  }

  /**
   * 공영주차장 기본 정보 조회
   */
  async getParkingLots(): Promise<ParkingLot[]> {
    const endpoint = `${this.baseUrl}/${this.parkingInfoKey}/json/GetParkingInfo/1/1000/`;
    
    try {
      const response = await fetch(endpoint);
      const data = (await response.json()) as any;
      
      if (!data.GetParkingInfo?.row) {
        console.warn('서울시 주차장 데이터를 가져올 수 없습니다');
        return [];
      }
      
      return data.GetParkingInfo.row.map((item: any) => this.mapToParkingLot(item));
    } catch (error) {
      console.error('서울시 API 호출 실패:', error);
      return [];
    }
  }
  
  /**
   * 실시간 주차 현황 조회
   */
  async getRealtimeStatus(): Promise<Map<string, { available: number; total: number }>> {
    const endpoint = `${this.baseUrl}/${this.parkingAvailKey}/json/GetParkingInfo/1/1000/`;
    const statusMap = new Map<string, { available: number; total: number }>();
    
    try {
      const response = await fetch(endpoint);
      const data = (await response.json()) as any;
      
      if (!data.GetParkingInfo?.row) {
        return statusMap;
      }

      data.GetParkingInfo.row.forEach((item: any) => {
        // NOW_PRK_VHCL_CNT: 현재 주차중인 차량 수
        // TPKCT: 총 주차면수
        const total = parseInt(item.TPKCT) || 0;
        const currentParked = parseInt(item.NOW_PRK_VHCL_CNT) || 0;
        const available = Math.max(0, total - currentParked);

        statusMap.set(item.PKLT_CD, {
          available,
          total
        });
      });
    } catch (error) {
      console.error('실시간 현황 조회 실패:', error);
    }
    
    return statusMap;
  }
  
  /**
   * 주차장 정보 + 실시간 현황 통합 조회
   */
  async getParkingLotsWithStatus(): Promise<ParkingLot[]> {
    const [lots, statusMap] = await Promise.all([
      this.getParkingLots(),
      this.getRealtimeStatus()
    ]);
    
    return lots.map(lot => {
      const status = statusMap.get(lot.code);
      if (status) {
        return {
          ...lot,
          totalSpaces: status.total,
          availableSpaces: status.available
        };
      }
      return lot;
    });
  }
  
  /**
   * API 응답을 ParkingLot 타입으로 변환
   * 실제 서울시 API 필드명 기준
   */
  private mapToParkingLot(item: any): ParkingLot {
    const total = parseInt(item.TPKCT) || 0;
    const currentParked = parseInt(item.NOW_PRK_VHCL_CNT) || 0;

    return {
      code: item.PKLT_CD || '',
      name: item.PKLT_NM || '이름 없음',
      address: item.ADDR || '',
      lat: 0, // 이 API에는 좌표 정보 없음
      lng: 0,
      totalSpaces: total,
      availableSpaces: Math.max(0, total - currentParked),
      baseRate: parseInt(item.BSC_PRK_CRG) || 0,
      baseTime: parseInt(item.BSC_PRK_HR) || 5,
      dayMaxRate: parseInt(item.DAY_MAX_CRG) || 0,
      operatingHours: `평일 ${item.WD_OPER_BGNG_TM || '0000'}-${item.WD_OPER_END_TM || '2400'}`,
      phone: item.TELNO || undefined,
      type: item.PRK_TYPE_NM?.includes('노외') ? '노외' : '노상'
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
