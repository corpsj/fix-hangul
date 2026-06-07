/**
 * fix-hangul — 검색 로직
 *
 * 매칭 우선순위:
 *   1) 정확 일치 (wrong 배열과 정확히 일치)
 *   2) 정규화 일치 (공백/특수문자 제거 후 일치)
 *   3) 부분 일치 (입력값이 wrong의 부분 문자열)
 *   4) Fuzzy 일치 (Levenshtein 거리 ≤ 2)
 */

// ============================================
// 1. 데이터 로드 (data.js에서 주입)
// ============================================

let ENTRIES = [];
let isDataLoaded = false;

async function loadEntries() {
  try {
    const response = await fetch('data/entries.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    ENTRIES = await response.json();
    isDataLoaded = true;
    renderInitialList();
  } catch (err) {
    console.warn('entries.json fetch 실패, fallback 사용:', err);
    // file:// 프로토콜 또는 네트워크 오류 시 data.js의 fallback 사용
    if (window.FIX_HANGUL_FALLBACK && Array.isArray(window.FIX_HANGUL_FALLBACK)) {
      ENTRIES = window.FIX_HANGUL_FALLBACK;
      isDataLoaded = true;
      renderInitialList();
    } else {
      showError('데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
    }
  }
}

// ============================================
// 2. 검색 알고리즘
// ============================================

function normalize(str) {
  return str
    .replace(/\s+/g, '')           // 공백 제거
    .replace(/[^\w가-힣ㄱ-ㅎㅏ-ㅣ]/g, '') // 특수문자 제거
    .toLowerCase();
}

/**
 * Levenshtein 거리 (편집 거리) 계산
 * 두 문자열 간 변환에 필요한 최소 편집 횟수
 */
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // 삭제
        matrix[i][j - 1] + 1,      // 삽입
        matrix[i - 1][j - 1] + cost // 치환
      );
    }
  }

  return matrix[a.length][b.length];
}

/**
 * 입력값과 가장 잘 매칭되는 entry 반환
 */
function searchEntry(query) {
  if (!query || !query.trim()) return null;

  const trimmed = query.trim();
  const normalizedInput = normalize(trimmed);

  if (!normalizedInput) return null;

  // 1순위: 정확 일치
  for (const entry of ENTRIES) {
    for (const wrong of entry.wrong) {
      if (wrong === trimmed) {
        return { entry, matchType: 'exact' };
      }
    }
  }

  // 2순위: 정규화 일치 (공백·특수문자 무시)
  for (const entry of ENTRIES) {
    for (const wrong of entry.wrong) {
      if (normalize(wrong) === normalizedInput) {
        return { entry, matchType: 'normalized' };
      }
    }
  }

  // 3순위: 부분 일치 (입력이 wrong의 부분)
  for (const entry of ENTRIES) {
    for (const wrong of entry.wrong) {
      if (
        wrong.includes(trimmed) && trimmed.length >= 2 ||
        trimmed.includes(wrong) && wrong.length >= 2
      ) {
        return { entry, matchType: 'partial' };
      }
    }
  }

  // 4순위: Fuzzy 일치 (Levenshtein 거리 ≤ 2)
  // 짧은 단어(3글자 이하)는 fuzzy 매칭 안 함 (오매칭 방지)
  // - '않' → '돼' 같은 1글자 fuzzy는 무의미
  // - '왼지' → '왠지' 같은 2글자 fuzzy는 유용
  if (normalizedInput.length >= 3) {
    for (const entry of ENTRIES) {
      for (const wrong of entry.wrong) {
        const dist = levenshtein(normalizedInput, normalize(wrong));
        if (dist > 0 && dist <= 2) {
          return { entry, matchType: 'fuzzy', distance: dist };
        }
      }
    }
  }

  return null;
}

// ============================================
// 3. 결과 렌더링
// ============================================

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderResult(matchResult) {
  const { entry, matchType, distance } = matchResult;
  const card = document.getElementById('resultCard');

  // 흔한 오류 HTML 생성
  const commonErrorsHtml = entry.commonErrors && entry.commonErrors.length
    ? entry.commonErrors.map(e => `
        <div class="flex items-start gap-2 text-sm mb-1">
          <span class="result-wrong">${escapeHtml(e.wrong)}</span>
          <span class="text-slate-400">·</span>
          <span class="text-slate-600 dark:text-slate-400 text-xs">${escapeHtml(e.note)}</span>
        </div>
      `).join('')
    : '<p class="text-sm text-slate-500 dark:text-slate-500">등록된 흔한 오류가 없습니다.</p>';

  // 관련 표기 링크
  const relatedHtml = entry.related && entry.related.length
    ? entry.related.map(rel => `
        <button class="result-related-link" data-related="${escapeHtml(rel)}">
          ${escapeHtml(rel)}
        </button>
      `).join('')
    : '<p class="text-sm text-slate-500 dark:text-slate-500">관련 표기 없음</p>';

  // 예문
  const examplesHtml = entry.examples.map(ex => `
    <div class="result-example">${escapeHtml(ex)}</div>
  `).join('');

  // 매칭 타입 표시
  const matchBadge = {
    'exact': '',
    'normalized': '<span class="text-xs text-amber-600 dark:text-amber-400 ml-2">(띄어쓰기 차이 무시)</span>',
    'partial': '<span class="text-xs text-amber-600 dark:text-amber-400 ml-2">(부분 일치)</span>',
    'fuzzy': `<span class="text-xs text-amber-600 dark:text-amber-400 ml-2">(유사도 ${distance}단계 차이)</span>`,
  }[matchType] || '';

  card.innerHTML = `
    <div class="result-section">
      <div class="result-label">✅ 올바른 표기 ${matchBadge}</div>
      <div class="result-correction">${escapeHtml(entry.correct)}</div>
    </div>

    <div class="result-section">
      <div class="result-label">📖 교정 근거</div>
      <div class="result-content">${escapeHtml(entry.reason)}</div>
      <div class="text-xs text-slate-500 dark:text-slate-500 mt-1">근거: ${escapeHtml(entry.rule)}</div>
    </div>

    <div class="result-section">
      <div class="result-label">💡 예문</div>
      ${examplesHtml}
    </div>

    <div class="result-section">
      <div class="result-label">⚠️ 흔한 오류</div>
      ${commonErrorsHtml}
    </div>

    <div class="result-section">
      <div class="result-label">🔗 관련 표기</div>
      <div>${relatedHtml}</div>
    </div>

    <div class="result-section text-xs text-slate-500 dark:text-slate-500">
      카테고리: <span class="font-medium">${escapeHtml(entry.category)}</span>
    </div>
  `;

  // 관련 표기 클릭 시 검색
  card.querySelectorAll('[data-related]').forEach(btn => {
    btn.addEventListener('click', () => {
      const term = btn.dataset.related;
      document.getElementById('searchInput').value = term;
      handleSearch(term);
    });
  });

  showResult();
}

function renderSuggestions() {
  hideResult();
  document.getElementById('suggestionsSection').classList.remove('hidden');
}

function showResult() {
  document.getElementById('resultSection').classList.remove('hidden');
  document.getElementById('suggestionsSection').classList.add('hidden');
  document.getElementById('initialSection').classList.add('hidden');
  // 결과로 스크롤 (모바일 UX)
  setTimeout(() => {
    document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function hideResult() {
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('initialSection').classList.add('hidden');
}

function showInitial() {
  document.getElementById('resultSection').classList.add('hidden');
  document.getElementById('suggestionsSection').classList.add('hidden');
  document.getElementById('initialSection').classList.remove('hidden');
}

function showError(message) {
  const card = document.getElementById('resultCard');
  card.innerHTML = `
    <div class="text-center py-8">
      <div class="text-4xl mb-2">⚠️</div>
      <p class="text-slate-600 dark:text-slate-400">${escapeHtml(message)}</p>
    </div>
  `;
  showResult();
}

function renderInitialList() {
  const list = document.getElementById('entryList');
  const count = document.getElementById('entryCount');

  count.textContent = `총 ${ENTRIES.length}개`;

  // 각 entry의 첫 번째 wrong을 대표 오기로
  list.innerHTML = ENTRIES.map(entry => {
    const wrong = entry.wrong[0];
    return `
      <div class="entry-item" data-term="${escapeHtml(wrong)}">
        <span class="entry-wrong">${escapeHtml(wrong)}</span>
        <span class="entry-arrow">→</span>
        <span class="entry-correct">${escapeHtml(entry.correct)}</span>
        <span class="entry-category">${escapeHtml(entry.category)}</span>
      </div>
    `;
  }).join('');

  // 클릭 시 검색
  list.querySelectorAll('.entry-item').forEach(item => {
    item.addEventListener('click', () => {
      const term = item.dataset.term;
      document.getElementById('searchInput').value = term;
      handleSearch(term);
    });
  });
}

// ============================================
// 4. 검색 핸들러
// ============================================

function handleSearch(query) {
  if (!isDataLoaded) {
    showError('아직 데이터를 불러오는 중이에요. 잠시만요!');
    return;
  }

  const result = searchEntry(query);
  if (result) {
    renderResult(result);
  } else {
    renderSuggestions();
  }
}

// ============================================
// 5. 다크모드
// ============================================

function initTheme() {
  const stored = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (stored === 'dark' || (!stored && prefersDark)) {
    document.documentElement.classList.add('dark');
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// ============================================
// 6. 초기화
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  // 검색 폼
  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSearch(input.value);
  });

  // 예시 클릭
  document.querySelectorAll('.search-example').forEach(btn => {
    btn.addEventListener('click', () => {
      const term = btn.textContent.trim();
      input.value = term;
      handleSearch(term);
    });
  });

  // 다크모드 토글
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);

  // 데이터 로드
  loadEntries();
});
