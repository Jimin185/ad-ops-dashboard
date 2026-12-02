import { naverRequest } from "@/lib/adapters/live";
import { withNaverSaAccounts } from "@/lib/naver-sa-registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 네이버 SA 키워드 입찰가 일괄 변경. POST { customerId, items: [{ nccKeywordId, nccAdgroupId, bidAmt }] }
// 안전장치: 한 번에 200개, 입찰가 70~100,000원(10원 단위). 변경 후 결과는 /api/sa/probe 로 재조회해 확인한다.
export async function POST(request: Request) {
  return withNaverSaAccounts(request, async () => {
    try {
      const body = (await request.json()) as { customerId?: string; items?: { nccKeywordId?: string; nccAdgroupId?: string; bidAmt?: number }[] };
      const customerId = String(body.customerId || "").replace(/[^0-9]/g, "");
      const items = Array.isArray(body.items) ? body.items : [];
      if (!customerId || !items.length) return Response.json({ error: "customerId와 items가 필요합니다." }, { status: 400 });
      if (items.length > 200) return Response.json({ error: "한 번에 200개까지만 바꿀 수 있어요." }, { status: 400 });
      for (const item of items) {
        const bid = Number(item.bidAmt);
        if (!item.nccKeywordId || !item.nccAdgroupId) return Response.json({ error: "nccKeywordId, nccAdgroupId가 필요합니다." }, { status: 400 });
        if (!Number.isInteger(bid) || bid < 70 || bid > 100000 || bid % 10 !== 0) return Response.json({ error: `입찰가는 70~100,000원, 10원 단위여야 해요 (${item.nccKeywordId}: ${item.bidAmt}).` }, { status: 400 });
      }
      const payload = items.map((item) => ({ nccKeywordId: item.nccKeywordId, nccAdgroupId: item.nccAdgroupId, bidAmt: Number(item.bidAmt), useGroupBidAmt: false }));
      const result = await naverRequest("PUT", "/ncc/keywords?fields=bidAmt", payload, customerId);
      const rows = Array.isArray(result) ? result : [];
      return Response.json({ updated: rows.length, rows: rows.map((row: any) => ({ nccKeywordId: row.nccKeywordId, bidAmt: row.bidAmt, useGroupBidAmt: row.useGroupBidAmt })) });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "입찰가를 바꾸지 못했습니다." }, { status: 500 });
    }
  });
}
