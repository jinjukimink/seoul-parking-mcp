// src/worker.ts - Cloudflare Workers용 MCP 서버
import { searchParking, searchParkingSchema } from './tools/search-parking.js';
import { recommendParking, recommendParkingSchema } from './tools/recommend-parking.js';
import { getParkingDetail, getParkingDetailSchema } from './tools/get-parking-detail.js';
import type { Env } from './types/index.js';

interface WorkerEnv {
  SEOUL_PARKING_INFO_KEY: string;
  SEOUL_PARKING_AVAIL_KEY: string;
  KAKAO_API_KEY?: string;
}

// MCP Tool 정의
const TOOLS = [
  {
    name: "search_parking_lots",
    description: "서울시 공영주차장을 검색합니다. 구/동 단위로 검색 가능합니다. (예: 강남구, 마포구 서교동)",
    inputSchema: {
      type: "object",
      properties: {
        district: {
          type: "string",
          description: "구 이름 (예: 강남구, 마포구, 송파구)",
        },
        dong: {
          type: "string",
          description: "동 이름 - 선택사항 (예: 역삼동, 서교동, 잠실동)",
        },
        available_only: {
          type: "boolean",
          description: "주차 가능한 곳만 검색",
          default: false,
        },
        sort_by: {
          type: "string",
          enum: ["price", "capacity", "availability"],
          description: "정렬 기준: price(가격순), capacity(규모순), availability(여유공간순)",
          default: "capacity",
        },
        limit: {
          type: "number",
          description: "최대 결과 수 (기본 10개)",
          default: 10,
        },
      },
      required: ["district"],
    },
  },
  {
    name: "recommend_parking",
    description: "주차장을 세 가지 기준(가격, 규모, 여유공간)으로 각각 추천합니다.",
    inputSchema: {
      type: "object",
      properties: {
        district: {
          type: "string",
          description: "구 이름 (예: 강남구, 마포구)",
        },
        dong: {
          type: "string",
          description: "동 이름 - 선택사항 (예: 역삼동, 서교동)",
        },
        count: {
          type: "number",
          description: "각 기준별 추천 개수 (기본 3개)",
          default: 3,
        },
      },
      required: ["district"],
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
];

// JSON-RPC 응답 헬퍼
function jsonRpcResponse(id: string | number | null, result: unknown) {
  return Response.json({
    jsonrpc: "2.0",
    id,
    result,
  });
}

function jsonRpcError(id: string | number | null, code: number, message: string) {
  return Response.json({
    jsonrpc: "2.0",
    id,
    error: { code, message },
  });
}

// Tool 실행
async function executeTool(name: string, args: Record<string, unknown>, env: Env) {
  switch (name) {
    case "search_parking_lots": {
      const params = searchParkingSchema.parse(args);
      return await searchParking(params, env);
    }
    case "recommend_parking": {
      const params = recommendParkingSchema.parse(args);
      return await recommendParking(params, env);
    }
    case "get_parking_detail": {
      const params = getParkingDetailSchema.parse(args);
      return await getParkingDetail(params, env);
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// MCP JSON-RPC 요청 처리
async function handleMcpRequest(request: Request, workerEnv: WorkerEnv): Promise<Response> {
  const env: Env = {
    SEOUL_PARKING_INFO_KEY: workerEnv.SEOUL_PARKING_INFO_KEY,
    SEOUL_PARKING_AVAIL_KEY: workerEnv.SEOUL_PARKING_AVAIL_KEY,
    KAKAO_API_KEY: workerEnv.KAKAO_API_KEY,
  };

  try {
    const body = await request.json() as {
      jsonrpc: string;
      id: string | number | null;
      method: string;
      params?: Record<string, unknown>;
    };

    const { id, method, params } = body;

    switch (method) {
      case "initialize":
        return jsonRpcResponse(id, {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: {},
          },
          serverInfo: {
            name: "seoul-parking",
            version: "1.0.0",
          },
        });

      case "tools/list":
        return jsonRpcResponse(id, { tools: TOOLS });

      case "tools/call": {
        const toolName = params?.name as string;
        const toolArgs = (params?.arguments || {}) as Record<string, unknown>;

        try {
          const result = await executeTool(toolName, toolArgs, env);
          return jsonRpcResponse(id, {
            content: [
              {
                type: "text",
                text: JSON.stringify(result, null, 2),
              },
            ],
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return jsonRpcResponse(id, {
            content: [
              {
                type: "text",
                text: `Error: ${errorMessage}`,
              },
            ],
            isError: true,
          });
        }
      }

      default:
        return jsonRpcError(id, -32601, `Method not found: ${method}`);
    }
  } catch (error) {
    return jsonRpcError(null, -32700, "Parse error");
  }
}

// CORS 헤더
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json(
        {
          status: "ok",
          service: "seoul-parking-mcp",
          version: "1.0.0",
          endpoints: {
            mcp: "/mcp",
            sse: "/sse",
          },
        },
        { headers: corsHeaders }
      );
    }

    // MCP JSON-RPC endpoint
    if (url.pathname === "/mcp" && request.method === "POST") {
      const response = await handleMcpRequest(request, env);
      // CORS 헤더 추가
      const headers = new Headers(response.headers);
      Object.entries(corsHeaders).forEach(([key, value]) => {
        headers.set(key, value);
      });
      return new Response(response.body, {
        status: response.status,
        headers,
      });
    }

    // SSE endpoint for MCP (Server-Sent Events)
    if (url.pathname === "/sse") {
      return new Response(
        "SSE endpoint - Use POST /mcp for JSON-RPC requests",
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "text/plain",
          },
        }
      );
    }

    // 404
    return Response.json(
      { error: "Not found", availableEndpoints: ["/", "/mcp", "/sse"] },
      { status: 404, headers: corsHeaders }
    );
  },
};
