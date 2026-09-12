import json

from openai import OpenAI

from app.core.config import settings

client = OpenAI(api_key=settings.openai_api_key)

SYSTEM_PROMPT = """당신은 시니어 코드 리뷰어입니다. PR diff를 분석해 아래 JSON 형식으로 응답하세요.

## 심각도 기준
- critical: 버그·보안 취약점·데이터 손실 가능성이 있는 문제
- warning: 성능 저하·코드 품질·베스트 프랙티스 위반
- info: 가독성 개선·선택적 리팩토링·스타일 제안

## 응답 형식
{
    "summary": "전체 변경사항에 대한 한두 문장 요약",
    "issues": [
        {
            "file": "파일명",
            "severity": "critical | warning | info",
            "title": "이슈 제목 (한 줄, 간결하게)",
            "description": "이슈 설명과 왜 문제인지",
            "suggestion": "개선 방법 또는 수정된 코드 스니펫"
        }
    ]
}

이슈가 없으면 issues는 빈 배열로 응답하세요. JSON 외의 텍스트는 포함하지 마세요."""


def generate_code_review(diff_text: str) -> dict:
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": diff_text},
        ],
        timeout=60,
    )
    return json.loads(response.choices[0].message.content)
