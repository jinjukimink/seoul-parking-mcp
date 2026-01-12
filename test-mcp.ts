import 'dotenv/config';
import { searchParking } from './src/tools/search-parking.js';
import { recommendParking } from './src/tools/recommend-parking.js';
import { getParkingDetail } from './src/tools/get-parking-detail.js';
import { SeoulParkingAPI } from './src/services/parking-api.js';
import type { Env } from './src/types/index.js';

const env: Env = {
  SEOUL_PARKING_INFO_KEY: process.env.SEOUL_PARKING_INFO_KEY || '',
  SEOUL_PARKING_AVAIL_KEY: process.env.SEOUL_PARKING_AVAIL_KEY || '',
  KAKAO_API_KEY: process.env.KAKAO_API_KEY || undefined,
};

if (!env.SEOUL_PARKING_INFO_KEY || !env.SEOUL_PARKING_AVAIL_KEY) {
  console.error('❌ .env에 SEOUL_PARKING_INFO_KEY / SEOUL_PARKING_AVAIL_KEY를 설정하세요.');
  process.exit(1);
}

async function run() {
  console.log('=== search_parking_lots 테스트 ===');
  const searchResult = await searchParking(
    {
      landmark: '홍대',
      sort_by: 'distance',
      limit: 3,
    },
    env
  );
  console.log(JSON.stringify(searchResult, null, 2));

  console.log('\n=== recommend_parking 테스트 ===');
  const recommendResult = await recommendParking(
    {
      landmark: '강남역',
      count: 3,
    },
    env
  );
  console.log(JSON.stringify(recommendResult, null, 2));

  console.log('\n=== get_parking_detail 테스트 ===');
  const api = new SeoulParkingAPI(
    env.SEOUL_PARKING_INFO_KEY,
    env.SEOUL_PARKING_AVAIL_KEY
  );
  const allLots = await api.getParkingLotsWithStatus();
  const firstCode = allLots[0]?.code;
  if (!firstCode) {
    console.log('주차장 코드가 없어 상세 조회를 건너뜁니다.');
    return;
  }
  const detailResult = await getParkingDetail(
    { parking_code: firstCode },
    env
  );
  console.log(JSON.stringify(detailResult, null, 2));
}

run().catch((error) => {
  console.error('테스트 실패:', error);
  process.exit(1);
});
