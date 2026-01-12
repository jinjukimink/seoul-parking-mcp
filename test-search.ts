import 'dotenv/config';
import { SeoulParkingAPI } from './src/services/parking-api.js';

async function test() {
  const api = new SeoulParkingAPI(
    process.env.SEOUL_PARKING_INFO_KEY || '',
    process.env.SEOUL_PARKING_AVAIL_KEY || ''
  );

  const lots = await api.getParkingLots();

  // 주소에서 구 추출
  const districts = new Map<string, number>();
  lots.forEach(lot => {
    const match = lot.address.match(/([가-힣]+구)/);
    if (match) {
      districts.set(match[1], (districts.get(match[1]) || 0) + 1);
    }
  });

  console.log('=== 서울시 시영주차장 구별 분포 ===\n');
  console.log('총 주차장 수:', lots.length);
  console.log('');

  // 정렬해서 출력
  [...districts.entries()]
    .sort((a, b) => b[1] - a[1])
    .forEach(([district, count]) => {
      console.log(`${district}: ${count}개`);
    });

  console.log('\n=== 서울시 25개 구 중 데이터 있는 구 ===');
  console.log(`${districts.size}개 구에 주차장 데이터 존재`);
}

test();
