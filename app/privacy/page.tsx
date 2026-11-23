export const metadata = { title: "개인정보처리방침 · 데이터 삭제 안내" };

const section = { marginTop: 28 } as const;

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 20px", lineHeight: 1.7, color: "#1f2328", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>개인정보처리방침</h1>
      <p style={{ color: "#5a6068" }}>크리에이팁 광고 운영 도구 · 시행일 2026년 11월 23일</p>

      <section style={section}>
        <h2 style={{ fontSize: 18 }}>1. 목적</h2>
        <p>본 도구는 크리에이팁(이하 &quot;회사&quot;)이 광고주로부터 위임받은 광고 계정의 캠페인 조회·설정·성과 보고를 위해 내부적으로 사용하는 업무용 애플리케이션입니다. 일반 이용자를 대상으로 하는 서비스가 아니며, Facebook 로그인을 통한 일반 사용자 정보를 수집하지 않습니다.</p>
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 18 }}>2. 처리하는 정보</h2>
        <p>광고 플랫폼 API를 통해 회사 및 광고주가 권한을 부여한 광고 계정의 캠페인·광고세트·광고 설정과 노출·클릭·비용·전환 등 집계된 성과 데이터만 처리합니다. 개별 이용자를 식별할 수 있는 개인정보는 수집·저장하지 않습니다.</p>
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 18 }}>3. 이용 및 보관</h2>
        <p>처리한 데이터는 광고 운영과 광고주 보고 목적에만 이용하며 제3자에게 판매하거나 제공하지 않습니다. 성과 데이터는 보고 목적 달성 시까지 보관하며, 광고주와의 계약 종료 또는 요청 시 지체 없이 삭제합니다.</p>
      </section>

      <section style={section} id="data-deletion">
        <h2 style={{ fontSize: 18 }}>4. 데이터 삭제 안내</h2>
        <p>Facebook 설정의 &quot;앱 및 웹사이트&quot; 메뉴에서 본 앱의 연결을 해제하면 본 앱의 광고 계정 접근 권한이 즉시 철회됩니다. 본 도구에 저장된 성과 데이터의 삭제를 원하시면 아래 문의처로 광고 계정 정보와 함께 요청해 주세요. 확인 후 영업일 기준 7일 이내에 관련 데이터를 삭제하고 결과를 회신드립니다.</p>
      </section>

      <section style={section}>
        <h2 style={{ fontSize: 18 }}>5. 문의처</h2>
        <p>크리에이팁 · https://creatip.co.kr</p>
      </section>
    </main>
  );
}
