// 로컬 개발용 환경 변수 로드
import "dotenv/config";

// src/index.ts
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { searchParking, searchParkingSchema } from "./tools/search-parking.js";
import {
  recommendParking,
  recommendParkingSchema,
} from "./tools/recommend-parking.js";
import {
  getParkingDetail,
  getParkingDetailSchema,
} from "./tools/get-parking-detail.js";
import type { Env } from "./types/index.js";

// 환경 변수 로드 (Node.js 환경 체크로 타입 안전성 보장)
const env: Env = {
  SEOUL_PARKING_INFO_KEY:
    (typeof process !== "undefined" && process.env?.SEOUL_PARKING_INFO_KEY) || "",
  SEOUL_PARKING_AVAIL_KEY:
    (typeof process !== "undefined" && process.env?.SEOUL_PARKING_AVAIL_KEY) || "",
  KAKAO_API_KEY:
    (typeof process !== "undefined" && process.env?.KAKAO_API_KEY) || undefined,
};

// API 키 검증 (Node.js 환경에서만)
if (typeof process !== "undefined") {
  if (!env.SEOUL_PARKING_INFO_KEY) {
    console.error("❌ SEOUL_PARKING_INFO_KEY가 설정되지 않았습니다.");
    console.error("   공영주차장 안내정보 API 키를 .env 파일에 설정하세요.");
    process.exit(1);
  }
  if (!env.SEOUL_PARKING_AVAIL_KEY) {
    console.error("❌ SEOUL_PARKING_AVAIL_KEY가 설정되지 않았습니다.");
    console.error("   실시간 주차대수 API 키를 .env 파일에 설정하세요.");
    process.exit(1);
  }
}

// MCP 서버 생성
const server = new Server(
  {
    name: "seoul-parking",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Tool 목록 핸들러
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_parking_lots",
        description:
          "서울시 공영주차장을 검색합니다. 랜드마크(지하철역, 번화가 등), 행정구역(구/동), 또는 좌표로 검색 가능합니다.",
        inputSchema: {
          type: "object",
          properties: {
            landmark: {
              type: "string",
              description:
                "랜드마크 이름 (예: 강남역, 홍대, 코엑스, 여의도공원 등)",
            },
            district: {
              type: "string",
              description: "구 이름 (예: 강남구, 마포구)",
            },
            dong: {
              type: "string",
              description: "동 이름 (예: 역삼동, 서교동)",
            },
            lat: {
              type: "number",
              description: "위도 (직접 좌표 입력 시)",
            },
            lng: {
              type: "number",
              description: "경도 (직접 좌표 입력 시)",
            },
            radius: {
              type: "number",
              description: "검색 반경 (km, 기본 1km)",
              default: 1,
            },
            available_only: {
              type: "boolean",
              description: "주차 가능한 곳만 검색",
              default: false,
            },
            sort_by: {
              type: "string",
              enum: ["distance", "price", "capacity", "availability"],
              description:
                "정렬 기준: distance(거리순), price(가격순), capacity(규모순), availability(여유공간순)",
              default: "distance",
            },
            limit: {
              type: "number",
              description: "최대 결과 수 (기본 10개)",
              default: 10,
            },
          },
        },
      },
      {
        name: "recommend_parking",
        description:
          "주차장을 세 가지 기준(가격, 규모, 거리)으로 각각 추천합니다.",
        inputSchema: {
          type: "object",
          properties: {
            landmark: {
              type: "string",
              description: "랜드마크 이름 (예: 강남역, 홍대)",
            },
            lat: {
              type: "number",
              description: "위도",
            },
            lng: {
              type: "number",
              description: "경도",
            },
            radius: {
              type: "number",
              description: "검색 반경 (km, 기본 1km)",
              default: 1,
            },
            count: {
              type: "number",
              description: "각 기준별 추천 개수 (기본 3개)",
              default: 3,
            },
          },
        },
      },
      {
        name: "get_parking_detail",
        description: "특정 주차장의 상세 정보를 조회합니다.",
        inputSchema: {
          type: "object",
          properties: {
            parking_code: {
              type: "string",
              description: "주차장 코드 (검색 결과에서 확인)",
            },
          },
          required: ["parking_code"],
        },
      },
    ],
  };
});

// Tool 실행 핸들러
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    switch (request.params.name) {
      case "search_parking_lots": {
        const params = searchParkingSchema.parse(request.params.arguments);
        const result = await searchParking(params, env);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "recommend_parking": {
        const params = recommendParkingSchema.parse(request.params.arguments);
        const result = await recommendParking(params, env);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_parking_detail": {
        const params = getParkingDetailSchema.parse(request.params.arguments);
        const result = await getParkingDetail(params, env);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${request.params.name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// 서버 시작
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  if (typeof process !== "undefined") {
    console.error("Seoul Parking MCP Server running on stdio");
  }
}

main().catch((error) => {
  if (typeof process !== "undefined") {
    console.error("Fatal error:", error);
    process.exit(1);
  }
});
