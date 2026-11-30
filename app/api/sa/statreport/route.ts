import { naverStatReport } from "@/lib/adapters/live";
import { withNaverSaAccounts } from "@/lib/naver-sa-registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 읽기 전용: 네이버 SA 일자 리포트(stat-reports) 원본 행 조회. 디바이스(PC/모바일) 구분이 그대로 남는다.
// GET ?customerId=&date=YYYY-MM-DD&reportTp=AD  → { rows } 또는 아직 생성 중이면 { status: "pending" } (다시 부르면 이어서 기다림)
const ALLOWED = new Set(["AD", "AD_DETAIL", "AD_CONVERSION", "EXPKEYWORD"]);

export async function GET(request: Request) {
  return withNaverSaAccounts(request, async () => {
    const params = new URL(request.url).searchParams;
    const customerId = String(params.get("customerId") || "").replace(/[^0-9]/g, "");
    const date = params.get("date") || "";
    const reportTp = params.get("reportTp") || "AD";
    if (!customerId || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !ALLOWED.has(reportTp)) {
      return Response.json({ error: "customerId, date(YYYY-MM-DD), reportTp(AD|AD_DETAIL|AD_CONVERSION|EXPKEYWORD)가 필요합니다." }, { status: 400 });
    }
    try {
      const rows = await naverStatReport(customerId, reportTp, date, 40_000);
      if (rows === "pending") return Response.json({ status: "pending" }, { status: 202 });
      return Response.json({ status: "ok", rows });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "리포트 조회 실패" }, { status: 500 });
    }
  });
}
