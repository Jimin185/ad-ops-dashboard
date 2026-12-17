import { withNaverSaAccounts } from "@/lib/naver-sa-registry";
import { naverRequest } from "@/lib/adapters/live";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 파워링크 추가제목(HEADLINE 확장소재) 관리: 등록(POST) · ON/OFF(PUT). 다른 확장소재 타입은 다루지 않는다.
export async function POST(request: Request) {
  return withNaverSaAccounts(request, async () => {
    try {
      const body = (await request.json()) as { customerId?: string; ownerId?: string; headline?: string; pin?: number; pcChannelId?: string; mobileChannelId?: string };
      const headline = String(body.headline || "").trim();
      if (!body.customerId || !body.ownerId) return Response.json({ error: "customerId와 ownerId가 필요합니다." }, { status: 400 });
      if (!headline) return Response.json({ error: "추가제목이 필요합니다." }, { status: 400 });
      if (headline.length > 15) return Response.json({ error: `추가제목이 15자를 넘어요 (${headline.length}자).` }, { status: 400 });
      const adExtension: Record<string, unknown> = { headline };
      if (body.pin) adExtension.pin = body.pin;
      const payload: Record<string, unknown> = { ownerId: body.ownerId, type: "HEADLINE", adExtension };
      if (body.pcChannelId) payload.pcChannelId = body.pcChannelId;
      if (body.mobileChannelId) payload.mobileChannelId = body.mobileChannelId;
      const created = await naverRequest("POST", "/ncc/ad-extensions", payload, body.customerId);
      return Response.json({ created: { id: String(created?.nccAdExtensionId || ""), inspect: String(created?.inspectStatus || "") } });
    } catch (error) {
      const message = error instanceof Error ? error.message : "추가제목을 등록하지 못했습니다.";
      console.error(`sa/ext 등록 실패 — ${message}`);
      return Response.json({ error: message }, { status: 500 });
    }
  });
}

export async function PUT(request: Request) {
  return withNaverSaAccounts(request, async () => {
    try {
      const body = (await request.json()) as { customerId?: string; id?: string; on?: boolean };
      if (!body.customerId || !body.id || typeof body.on !== "boolean") return Response.json({ error: "customerId, id, on이 필요합니다." }, { status: 400 });
      const current = await naverRequest("GET", `/ncc/ad-extensions/${encodeURIComponent(body.id)}`, undefined, body.customerId);
      if (current?.type !== "HEADLINE") return Response.json({ error: "추가제목(HEADLINE)만 바꿀 수 있습니다." }, { status: 400 });
      await naverRequest("PUT", `/ncc/ad-extensions/${encodeURIComponent(body.id)}?fields=userLock`, { nccAdExtensionId: body.id, userLock: !body.on }, body.customerId);
      return Response.json({ ok: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "추가제목 상태를 바꾸지 못했습니다.";
      console.error(`sa/ext 상태 변경 실패 — ${message}`);
      return Response.json({ error: message }, { status: 500 });
    }
  });
}
