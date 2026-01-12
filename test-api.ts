import 'dotenv/config';
import { SeoulParkingAPI } from './src/services/parking-api.js';

async function testAPI() {
  const infoKey = process.env.SEOUL_PARKING_INFO_KEY;
  const availKey = process.env.SEOUL_PARKING_AVAIL_KEY;

  console.log('=== API 키 확인 ===');
  console.log('SEOUL_PARKING_INFO_KEY:', infoKey ? `설정됨 (${infoKey.substring(0, 8)}...)` : '❌ 없음');
  console.log('SEOUL_PARKING_AVAIL_KEY:', availKey ? `설정됨 (${availKey.substring(0, 8)}...)` : '❌ 없음');

  if (!infoKey || !availKey) {
    console.log('\n⚠️ .env 파일에 API 키를 설정해주세요');
    process.exit(1);
  }

  console.log('\n=== API 호출 테스트 ===');
  const api = new SeoulParkingAPI(infoKey, availKey);

  // 기본 정보 API 테스트
  console.log('\n1. 공영주차장 안내정보 API (GetParkingInfo)...');
  try {
    const lots = await api.getParkingLots();
    console.log('   ✅ 성공! 총', lots.length, '개 주차장 조회');
    if (lots.length > 0) {
      console.log('   예시:', lots[0].name, '-', lots[0].address);
    }
  } catch (e: any) {
    console.log('   ❌ 실패:', e.message);
  }

  // 실시간 API 테스트
  console.log('\n2. 실시간 주차대수 API (GetParkingAvail)...');
  try {
    const status = await api.getRealtimeStatus();
    console.log('   ✅ 성공! 총', status.size, '개 주차장 실시간 현황 조회');
  } catch (e: any) {
    console.log('   ❌ 실패:', e.message);
  }

  console.log('\n=== 테스트 완료 ===');
}

testAPI();
