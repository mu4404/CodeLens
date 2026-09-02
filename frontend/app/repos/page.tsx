import { apiFetch } from "@/lib/api";
import RepoList from "./RepoList";

export default async function ReposPage() {
  const repos = await apiFetch("/repos");

  return (
    <div className="max-w-[840px] mx-auto px-8 py-10">
      <div className="mb-8">
        <h1 className="text-[32px] font-bold tracking-[-0.02em] leading-tight mb-1">
          저장소 연동
        </h1>
        <p className="text-[15px] text-muted">
          연동한 저장소의 PR에만 CodeLens가 동작합니다.
        </p>
      </div>
      <RepoList initialRepos={repos} />
    </div>
  );
}
