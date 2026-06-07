/**
 * data.js — data/entries.json을 미리 임베드 (CORS 회피용 fallback)
 *
 * 이 사이트는 entries.json을 fetch하지만,
 * file:// 프로토콜에서는 fetch가 막혀서
 * data.js에 직접 임베드한 fallback 데이터를 사용합니다.
 *
 * 운영 환경(https://)에서는 fetch가 정상 동작하므로 무시됩니다.
 */

window.FIX_HANGUL_FALLBACK = [
  {
    "id": "kkuneo-ilkgi",
    "wrong": ["끄어읽기", "끊어 읽기", "끊어읽 기"],
    "correct": "끊어읽기",
    "rule": "표준국어대사전",
    "reason": "'끊다'의 활용형은 '끊어'이며, 한 단어로 붙여 씁니다.",
    "examples": [
      "시를 끊어읽기처럼 끊어 읽었다.",
      "발표 중 자연스러운 끊어읽기가 청취 이해도를 높인다."
    ],
    "commonErrors": [
      { "wrong": "끄어읽기", "note": "'끊다'의 어간이 '끊-'" },
      { "wrong": "끊어 읽기", "note": "띄어쓰기 오류" }
    ],
    "related": ["띄어쓰기", "받침"],
    "category": "띄어쓰기"
  },
  {
    "id": "doe-dwae",
    "wrong": ["되"],
    "correct": "돼",
    "rule": "맞춤법 47항",
    "reason": "'되어'의 준말이므로 '돼'로 적습니다.",
    "examples": [
      "밥이 다 됐다 (O) / 밥이 다 되였다 (X)",
      "이렇게 돼도 괜찮아? (O) / 이렇게 되도 괜찮아? (X)"
    ],
    "commonErrors": [
      { "wrong": "되도", "note": "'되어'의 준말은 '돼'" },
      { "wrong": "되였다", "note": "줄임 적용 후 '됐다'" }
    ],
    "related": ["줄임"],
    "category": "맞춤법"
  },
  {
    "id": "anh-an",
    "wrong": ["안"],
    "correct": "않",
    "rule": "맞춤법 19항",
    "reason": "부정 의존명사·부사 앞 외에는 '않-'으로 받침을 유지합니다.",
    "examples": [
      "하지 않는다 (O) / 하지 안는다 (X)",
      "아직 먹지 않았다 (O) / 아직 먹지 안했다 (X)"
    ],
    "commonErrors": [
      { "wrong": "안했어", "note": "보조용언은 '않-' 받침 유지" }
    ],
    "related": ["보조용언"],
    "category": "맞춤법"
  },
  {
    "id": "eo-tteok-hae",
    "wrong": ["어떡해", "어떻해", "어떠케"],
    "correct": "어떡해",
    "rule": "표준어",
    "reason": "'어찌 + 하다'의 준말. 구어에서 자연스러운 표기입니다.",
    "examples": [
      "이걸 어쩌지? 어떡해? (O)",
      "어떠케 하면 좋을까? (X)"
    ],
    "commonErrors": [
      { "wrong": "어떠케", "note": "표준 외 표기" }
    ],
    "related": ["준말"],
    "category": "표준어"
  },
  {
    "id": "oenjeonghi",
    "wrong": ["왠지", "웬지"],
    "correct": "왠지",
    "rule": "표준어",
    "reason": "'왜 그런지'의 준말이므로 '왠지'가 표준입니다.",
    "examples": [
      "왠지 모르게 끌린다 (O) / 웬지 모르게 (X)"
    ],
    "commonErrors": [
      { "wrong": "웬지", "note": "표준 외 표기" }
    ],
    "related": ["준말"],
    "category": "표준어"
  }
];
