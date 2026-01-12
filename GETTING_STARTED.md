# Seoul Parking MCP Server - 시작 가이드

## 📦 1. 설치

```bash
# 의존성 설치
npm install

# 또는
pnpm install
```

## 🔑 2. API 키 설정

### 2.1 서울시 Open API 키 발급 (필수)

1. [서울 열린데이터광장](https://data.seoul.go.kr) 접속
2. 회원가입 및 로그인
3. 상단 메뉴 → "오픈API" → "인증키 신청"
4. 발급받은 키를 `wrangler.toml`에 입력:

```toml
[vars]
SEOUL_API_KEY = "여기에_발급받은_키_입력"
```

### 2.2 카카오 API 키 발급 (선택 - 추천)

캐시에 없는 장소 검색 시 사용됩니다.

1. [Kakao Developers](https://developers.kakao.com) 접속
2. 로그인 → "내 애플리케이션" → "애플리케이션 추가하기"
3. 앱 생성 후 "앱 키" → "REST API 키" 복사
4. Cloudflare 시크릿으로 저장:

```bash
wrangler secret put KAKAO_API_KEY
# 프롬프트에 REST API 키 입력
```

## 🚀 3. 로컬 개발

```bash
# 개발 서버 실행
npm run dev

# 새 터미널에서 MCP 테스트
npx @modelcontextprotocol/inspector
```

## 📤 4. Cloudflare Workers 배포

```bash
# 빌드
npm run build

# 배포
npm run deploy

# 배포 후 URL 확인 (예: https://seoul-parking-mcp.yourname.workers.dev)
```

## 🔗 5. Claude Desktop 연동

`claude_desktop_config.json` 파일에 추가:

### Cloudflare 배포 버전 (HTTPS)
```json
{
  "mcpServers": {
    "seoul-parking": {
      "url": "https://seoul-parking-mcp.yourname.workers.dev/sse"
    }
  }
}
```

### 로컬 개발 버전 (Stdio)
```json
{
  "mcpServers": {
    "seoul-parking": {
      "command": "node",
      "args": ["dist/index.js"],
      "cwd": "/path/to/seoul-parking-mcp"
    }
  }
}
```

## 🧪 6. 테스트

Claude에서 다음과 같이 사용해보세요:

```
"홍대에서 가까운 주차장 3개 추천해줘"
"강남구 역삼동에서 지금 주차 가능한 곳 찾아줘"
"코엑스 근처 주차장 가격 싼 순으로 보여줘"
```

## 🛠️ 트러블슈팅

### API 키 오류
- `wrangler.toml`의 SEOUL_API_KEY가 올바른지 확인
- 서울시 API 키가 활성화되었는지 확인

### 카카오 API 오류
- `wrangler secret list`로 KAKAO_API_KEY 설정 확인
- 카카오 개발자 콘솔에서 앱 상태 확인

### 빌드 오류
```bash
# node_modules 삭제 후 재설치
rm -rf node_modules package-lock.json
npm install
```

## 📝 지원하는 주요 랜드마크

**지하철역**: 강남역, 홍대입구역, 신촌역, 잠실역 등 50개 이상
**번화가**: 홍대, 강남, 명동, 이태원 등
**주요 시설**: 코엑스, 롯데월드, 여의도공원 등
**대학**: 서울대, 연세대, 고려대, 홍익대 등

전체 목록은 `src/data/landmarks.ts` 파일 참조

## 📚 더 알아보기

- [서울 열린데이터광장 API 문서](https://data.seoul.go.kr/dataList/OA-13252/A/1/datasetView.do)
- [Kakao Local API 문서](https://developers.kakao.com/docs/latest/ko/local/dev-guide)
- [MCP 공식 문서](https://modelcontextprotocol.io)
