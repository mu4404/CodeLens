import asyncio
import httpx

from app.core.celery_app import celery_app
from app.services.llm_provider import generate_code_review
from app.core.config import settings
from app.models import Review, ReviewIssue


async def _save_review(repo_full_name: str, pr_number: int, title: str, author: str, review_data: dict) -> None:
    from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

    engine = create_async_engine(settings.database_url)
    session_factory = async_sessionmaker(engine, expire_on_commit=False)

    async with session_factory() as session:
        review = Review(
            repo_full_name=repo_full_name,
            pr_number=pr_number,
            title=title,
            author=author,
            summary=review_data["summary"],
        )
        session.add(review)
        await session.flush()

        for issue in review_data["issues"]:
            session.add(ReviewIssue(review_id=review.id, **issue))

        await session.commit()

    await engine.dispose()


def _format_comment(review_data: dict) -> str:
    severity_emoji = {"critical": "🔴", "warning": "🟡", "info": "🔵"}
    lines = ["## 🤖 CodeLens 코드 리뷰", "", review_data["summary"], ""]

    for issue in review_data["issues"]:
        emoji = severity_emoji.get(issue["severity"], "")
        lines.append(f"### {emoji} `{issue['file']}` — {issue['title']}")
        lines.append(issue["description"])
        lines.append(f"\n**제안:** {issue['suggestion']}\n")

    return "\n".join(lines)


def _post_github_comment(repo_full_name: str, pr_number: int, review_data: dict) -> None:
    try:
        httpx.post(
            f"https://api.github.com/repos/{repo_full_name}/issues/{pr_number}/comments",
            headers={
                "Authorization": f"Bearer {settings.github_bot_token}",
                "Accept": "application/vnd.github+json",
            },
            json={"body": _format_comment(review_data)},
            timeout=15,
        )
    except Exception as exc:
        print(f"[CodeLens] GitHub 코멘트 등록 실패 (무시): {exc}")


@celery_app.task(bind=True, max_retries=3)
def process_pull_request_event(self, repo_full_name: str, pr_number: int, action: str, title: str, author: str):
    try:
        response = httpx.get(
            f"https://api.github.com/repos/{repo_full_name}/pulls/{pr_number}",
            headers={"Accept": "application/vnd.github.v3.diff"},
            timeout=30,
        )
        response.raise_for_status()
        diff_text = response.text

        review_data = generate_code_review(diff_text)

        asyncio.run(_save_review(repo_full_name, pr_number, title, author, review_data))

        _post_github_comment(repo_full_name, pr_number, review_data)

    except Exception as exc:
        countdown = 60 * (2 ** self.request.retries)  # 60s → 120s → 240s
        print(f"[CodeLens] task 실패 (재시도 {self.request.retries}/3, {countdown}초 후): {exc}")
        raise self.retry(exc=exc, countdown=countdown)
