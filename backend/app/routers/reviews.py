from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func

from app.core.database import async_session
from app.dependencies.auth import get_current_user
from app.models import Review, ReviewIssue

router = APIRouter()

VALID_SEVERITIES = {"critical", "warning", "info"}

CurrentUser = Annotated[dict, Depends(get_current_user)]
SeverityQuery = Annotated[Optional[str], Query(description="심각도 필터 (critical / warning / info)")]
RepoQuery = Annotated[Optional[str], Query(description="저장소 필터 (full_name)")]


@router.get("/reviews", responses={422: {"description": "잘못된 쿼리 파라미터"}})
async def list_reviews(
    user: CurrentUser,
    severity: SeverityQuery = None,
    repo: RepoQuery = None,
):
    if severity is not None and severity not in VALID_SEVERITIES:
        raise HTTPException(status_code=422, detail=f"severity는 {VALID_SEVERITIES} 중 하나여야 합니다.")

    async with async_session() as session:
        query = select(Review).order_by(Review.created_at.desc())
        if repo is not None:
            query = query.where(Review.repo_full_name == repo)

        result = await session.execute(query)
        reviews = result.scalars().all()

        count_result = await session.execute(
            select(ReviewIssue.review_id, ReviewIssue.severity, func.count())
            .group_by(ReviewIssue.review_id, ReviewIssue.severity)
        )
        counts: dict[int, dict[str, int]] = {}
        for review_id, sev, count in count_result.all():
            counts.setdefault(review_id, {})[sev] = count

        rows = [
            {
                "id": r.id,
                "repo_full_name": r.repo_full_name,
                "pr_number": r.pr_number,
                "title": r.title,
                "author": r.author,
                "summary": r.summary,
                "created_at": r.created_at,
                "critical_count": counts.get(r.id, {}).get("critical", 0),
                "warning_count": counts.get(r.id, {}).get("warning", 0),
                "info_count": counts.get(r.id, {}).get("info", 0),
            }
            for r in reviews
        ]

        if severity is not None:
            rows = [r for r in rows if counts.get(r["id"], {}).get(severity, 0) > 0]

        return rows


@router.get("/reviews/{review_id}")
async def get_review(review_id: int, user: CurrentUser):
    async with async_session() as session:
        review = await session.get(Review, review_id)
        if review is None:
            raise HTTPException(status_code=404, detail="리뷰를 찾을 수 없습니다")

        result = await session.execute(select(ReviewIssue).where(ReviewIssue.review_id == review_id))
        issues = result.scalars().all()

        return {
            "id": review.id,
            "repo_full_name": review.repo_full_name,
            "pr_number": review.pr_number,
            "title": review.title,
            "author": review.author,
            "summary": review.summary,
            "created_at": review.created_at,
            "issues": [
                {
                    "id": i.id,
                    "file": i.file,
                    "severity": i.severity,
                    "title": i.title,
                    "description": i.description,
                    "suggestion": i.suggestion,
                }
                for i in issues
            ],
        }
