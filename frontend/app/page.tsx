import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function LandingPage() {
  const token = cookies().get("access_token");
  if (token) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 pt-28 pb-24 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft border border-accent-border text-[12px] font-semibold text-accent mb-8 tracking-wide">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          <span>AI 코드 리뷰 자동화</span>
        </div>

        <h1 className="text-[56px] sm:text-[64px] font-bold leading-[1.05] tracking-[-0.025em] text-foreground max-w-[680px] text-balance mb-6">
          PR을 열면,
          <br />
          AI가 코드를
          <br />
          먼저 읽습니다
        </h1>

        <p className="text-[18px] text-muted leading-relaxed max-w-[480px] mb-10 text-balance">
          GitHub Pull Request가 올라오는 순간, AI가 코드 품질·잠재 버그·리팩토링
          포인트를 분석해 PR 코멘트로 남깁니다.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <a
            href="http://localhost:8000/auth/github"
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#1d1d1f] text-white text-[15px] font-semibold hover:bg-[#2d2d2f] active:scale-[0.97] active:bg-[#111] transition-all duration-100 ease-ios"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            GitHub로 계속하기
          </a>
          <a
            href="/dashboard"
            className="px-8 py-3.5 rounded-full border border-border text-[15px] font-semibold text-foreground hover:bg-surface-2 active:scale-[0.97] transition-all duration-100 ease-ios"
          >
            대시보드 둘러보기 →
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-surface-2">
        <div className="max-w-[980px] mx-auto px-6 py-20">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-border rounded-2xl overflow-hidden shadow-card">
            {[
              {
                icon: "⚡",
                title: "즉시 분석",
                desc: "PR이 열리는 즉시 Webhook을 받아 AI 리뷰가 자동으로 시작됩니다.",
              },
              {
                icon: "🎯",
                title: "심각도 분류",
                desc: "Critical · Warning · Info 3단계로 이슈를 분류해 우선순위를 바로 파악합니다.",
              },
              {
                icon: "💬",
                title: "PR 코멘트 자동 등록",
                desc: "분석 결과가 GitHub PR 코멘트로 직접 달려 리뷰 흐름을 끊지 않습니다.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-white px-8 py-8 first:rounded-l-2xl last:rounded-r-2xl">
                <div className="text-2xl mb-4">{f.icon}</div>
                <h3 className="text-[15px] font-bold tracking-tight mb-2">{f.title}</h3>
                <p className="text-[13.5px] text-muted leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
