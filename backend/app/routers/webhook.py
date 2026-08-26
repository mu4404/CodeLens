import hashlib
import hmac
import logging
from typing import Annotated, Optional

from fastapi import APIRouter, Header, HTTPException, Request

from app.core.config import settings
from app.services.pr_review import process_pull_request_event

router = APIRouter()
logger = logging.getLogger(__name__)

SignatureHeader = Annotated[Optional[str], Header()]
EventHeader = Annotated[Optional[str], Header()]


@router.post("/webhook/github", responses={401: {"description": "유효하지 않은 서명"}})
async def github_webhook(
    request: Request,
    x_hub_signature_256: SignatureHeader = None,
    x_github_event: EventHeader = None,
):
    body = await request.body()
    expected_signature = "sha256=" + hmac.new(
        settings.github_webhook_secret.encode(), body, hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, x_hub_signature_256 or ""):
        logger.warning("[Webhook] 서명 검증 실패 — event=%s", x_github_event)
        raise HTTPException(status_code=401, detail="유효하지 않은 서명입니다.")

    payload = await request.json()
    action = payload.get("action")

    logger.info("[Webhook] event=%s action=%s", x_github_event, action)

    if x_github_event == "pull_request" and action in ("opened", "synchronize"):
        repo = payload["repository"]["full_name"]
        pr_number = payload["number"]
        logger.info("[Webhook] PR 리뷰 큐 등록 — repo=%s pr=%s", repo, pr_number)
        process_pull_request_event.delay(
            repo_full_name=repo,
            pr_number=pr_number,
            action=action,
            title=payload["pull_request"]["title"],
            author=payload["pull_request"]["user"]["login"],
        )

    return {"status": "received"}
