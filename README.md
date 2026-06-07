# fix-hangul

> 한국어 맞춤법·띄어쓰기·외래어 표기 교정 도구. 표준국어대사전 기준. 무료. 정적 사이트.

## 🚀 로컬 실행

```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

## 📁 구조

```
fix-hangul/
├── index.html              # 메인 (검색 UI)
├── how-to-use.html         # 사용법
├── rules.html              # 표기 규칙 총정리 (SEO 핵심)
├── faq.html                # FAQ
├── about.html              # 소개
├── contact.html            # 문의
├── privacy.html            # 개인정보처리방침
├── sitemap.xml
├── robots.txt
├── _headers                # Cloudflare Pages 캐시 설정
├── css/style.css
├── js/
│   ├── app.js              # 검색 로직 (정확/부분/fuzzy)
│   └── data.js             # fetch 실패 시 fallback
├── data/entries.json       # 30개 표기 데이터
└── assets/
```

## ✨ 기능

- **3단계 매칭**: 정확 → 정규화 → 부분 → Fuzzy (Levenshtein ≤ 2)
- **다크모드**: 시스템 테마 자동 추적 + 수동 토글 (localStorage)
- **모바일 최적화**: 375px부터 모든 화면
- **AdSense 준비**: 정책 페이지 3개 + SEO 콘텐츠 페이지 3개

## 🌐 배포

```bash
# 1. GitHub repo
git init
git add .
git commit -m "Initial: 30 entries MVP"
gh repo create fix-hangul --public --source=. --push

# 2. Cloudflare Pages (웹 UI에서 1회)
# https://dash.cloudflare.com → Pages → Connect to Git
# → fix-hangul repo 선택 → 빌드 없음, 출력 디렉토리 ./
# → 도메인 연결
```

## 📊 데이터 확장

`data/entries.json`에 새 항목 추가만 하면 됨:

```json
{
  "id": "unique-id",
  "wrong": ["틀린표기1", "틀린표기2"],
  "correct": "올바른표기",
  "rule": "국립국어원 표준국어대사전",
  "reason": "왜 그런지 설명",
  "examples": ["예문1", "예문2"],
  "commonErrors": [{"wrong": "오류", "note": "설명"}],
  "related": ["관련항목1", "관련항목2"],
  "category": "띄어쓰기|맞춤법|외래어|한자어|표준어"
}
```

## 📝 라이선스

- 코드: MIT
- 데이터: 국립국어원 표준국어대사전 (공공누리 제1유형, 출처 표시)

---

© 2026 fix-hangul
