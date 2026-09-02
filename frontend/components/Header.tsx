import { cookies } from "next/headers";
import Link from "next/link";
import LogoutButton from "./LogoutButton";

function getLogin(token: string): string | null {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/")),
    );
    return payload.login ?? null;
  } catch {
    return null;
  }
}

export default function Header() {
  const token = cookies().get("access_token")?.value;
  if (!token) return null;

  const login = getLogin(token);

  return (
    <header className="sticky top-0 z-20 flex items-center gap-6 px-6 py-3 bg-white/85 backdrop-blur-xl backdrop-saturate-150 border-b border-black/[0.08]">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 active:opacity-60 transition-opacity duration-75"
      >
        <div className="w-6 h-6 rounded-[7px] bg-accent flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full border-[2.5px] border-white" />
        </div>
        <span className="font-mono text-[15px] font-semibold tracking-tight text-foreground">
          CodeLens
        </span>
      </Link>

      <nav className="flex gap-0.5">
        <Link
          href="/dashboard"
          className="px-3 py-1.5 rounded-lg text-[13px] font-medium text-muted hover:text-foreground hover:bg-black/[0.05] active:bg-black/[0.08] transition-all duration-100 ease-ios"
        >
          리뷰 대시보드
        </Link>
        <Link
          href="/repos"
          className="px-3 py-1.5 rounded-lg text-[13px] font-medium text-muted hover:text-foreground hover:bg-black/[0.05] active:bg-black/[0.08] transition-all duration-100 ease-ios"
        >
          저장소 연동
        </Link>
      </nav>

      <div className="flex-1" />

      {login && (
        <span className="text-[13px] text-muted font-mono">{login}</span>
      )}
      <LogoutButton />
    </header>
  );
}
