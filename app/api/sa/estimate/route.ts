import { naverRequest } from "@/lib/adapters/live";
import { withNaverSaAccounts } from "@/lib/naver-sa-registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 읽기 전용: 네이버 SA 순위별 평균 입찰가 견적. 계정 설정은 바꾸지 않는다.
// POST { customerId, device: "PC"|"MOBILE", keywords: string[] (최대 100), positions?: number[] (기본 1~5) }
// → { rows: [{ keyword, position, bid }] }
export async function POST(request: Request) {
  return withNaverSaAccounts(request, async () => {
    try {
      const body = (await request.json()) as { customerId?: string; device?: string; keywords?: string[]; positions?: number[] };
      const customerId = String(body.customerId || "").replace(/[^0-9]/g, "");
      const device = body.device === "PC" ? "PC" : "MOBILE";
      const keywords = Array.isArray(body.keywords) ? body.keywords.map((k) => String(k).trim()).filter(Boolean) : [];
      const positions = (Array.isArray(body.positions) && body.positions.length ? body.positions : [1, 2, 3, 4, 5])
        .map(Number).filter((p) => Number.isInteger(p) && p >= 1 && p <= 15);
      if (!customerId || !keywords.length || !positions.length) return Response.json({ error: "customerId, keywords가 필요합니다." }, { status: 400 });
      if (keywords.length * positions.length > 500) return Response.json({ error: "키워드×순위는 한 번에 500개까지입니다." }, { status: 400 });
      const items = keywords.flatMap((key) => positions.map((position) => ({ key, position })));
      const result: any = await naverRequest("POST", "/estimate/average-position-bid/keyword", { device, items }, customerId);
      const rows = Array.isArray(result?.estimate) ? result.estimate : [];
      return Response.json({ device, rows: rows.map((r: any) => ({ keyword: r.keyword, position: r.position, bid: r.bid })) });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "견적 조회 실패" }, { status: 500 });
    }
  });
}
