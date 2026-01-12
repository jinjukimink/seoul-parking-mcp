# Seoul Public Parking MCP Server

서울시 공영주차장 정보를 제공하는 MCP 서버입니다.

## 기능

- 🔍 지역/랜드마크 기반 주차장 검색
- 🚗 실시간 주차 가능 면수 조회
- 💰 요금 정보 제공
- 📍 거리순/가격순/규모순 정렬
- ⭐ Top 3 추천

## 설치

```bash
npm install
```

## 환경 설정

### 1. 서울시 Open API 키 발급
- https://data.seoul.go.kr 에서 회원가입 후 API 키 발급
- `wrangler.toml`의 `SEOUL_API_KEY`에 입력

### 2. 카카오 API 키 발급 (선택)
- https://developers.kakao.com 에서 앱 생성
- REST API 키 발급
- 시크릿 설정:
  ```bash
  wrangler secret put KAKAO_API_KEY
  ```

## 개발

```bash
# 로컬 개발 서버 실행
npm run dev

# 빌드
npm run build

# 배포
npm run deploy
```

## MCP Tools

### search_parking_lots
주차장 검색

**파라미터:**
- `landmark` (선택): 랜드마크 이름 (예: "강남역", "홍대")
- `district` (선택): 구 이름 (예: "강남구")
- `dong` (선택): 동 이름 (예: "역삼동")
- `lat`, `lng` (선택): 직접 좌표 입력
- `radius` (기본 1): 검색 반경 (km)
- `available_only` (기본 false): 주차 가능한 곳만
- `sort_by` (기본 distance): 정렬 기준
- `limit` (기본 10): 최대 결과 수

### get_parking_detail
특정 주차장 상세 정보

**파라미터:**
- `parking_code`: 주차장 코드

### recommend_parking
추천 주차장 (Top 3)

**파라미터:**
- `lat`, `lng`: 기준 좌표
- `criteria`: "price" | "capacity" | "distance"
- `count` (기본 3): 추천 개수

## 사용 예시

```
User: "홍대에서 가까운 주차장 3개 추천"
→ landmark="홍대", sort_by="distance", limit=3

User: "강남구 역삼동에서 지금 주차 가능한 곳"
→ district="강남구", dong="역삼동", available_only=true

User: "코엑스 근처 주차장 가격 싼 순으로"
→ landmark="코엑스", sort_by="price"
```

## 지원하는 주요 랜드마크

- 지하철역: 강남역, 홍대입구역, 신촌역, 잠실역 등 30개
- 번화가: 홍대, 강남, 명동, 이태원 등
- 주요 시설: 코엑스, 롯데월드, 여의도공원 등
- 대학: 서울대, 연세대, 고려대, 홍익대 등

## 라이선스

MIT
