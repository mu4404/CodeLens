from typing import Any

from app.core.config import settings
from app.services import openai_provider

SUPPORTED_PROVIDERS = ("openai",)


def generate_code_review(diff_text: str) -> dict[str, Any]:
    """PR diff를 분석해 코드 리뷰 결과를 반환합니다.

    Returns:
        {"summary": str, "issues": list[dict]} 형식의 딕셔너리
    Raises:
        ValueError: 지원하지 않는 LLM_PROVIDER 설정 시
    """
    if settings.llm_provider == "openai":
        return openai_provider.generate_code_review(diff_text)

    raise ValueError(
        f"지원하지 않는 LLM provider: {settings.llm_provider!r}. "
        f"지원 목록: {SUPPORTED_PROVIDERS}"
    )
