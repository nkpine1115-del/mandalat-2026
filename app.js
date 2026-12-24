/* ============================================================
   2027 만다라트 계획표 — app.js
   9×9 만다라트 · 실천 계획 추적(횟수/목표/달성률/완료) · 실시간 동기화 · 백업/인쇄
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 상수 ---------------- */
  var YEAR = 2027;

  /* 무료 Spark 요금제 프로젝트(kids-planner-sync)의 웹 앱 설정값.
     웹 앱 설정값은 비밀이 아니고(브라우저에 그대로 보이는 값), 실제 보호는
     추측할 수 없는 '보드 코드(mdl_...)'로 합니다. 결제가 필요한 기능은 쓰지 않아요. */
  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyA6jLGJrJiT9tkLctadLUheq78a4djqx04',
    authDomain: 'kids-planner-sync.firebaseapp.com',
    databaseURL: 'https://kids-planner-sync-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'kids-planner-sync',
    storageBucket: 'kids-planner-sync.firebasestorage.app',
    messagingSenderId: '371031327836',
    appId: '1:371031327836:web:a640c6d0c32c1bb1f01299'
  };

  // 두 기기가 함께 쓰는 기본 보드 코드 (mdl_ + 난수 24자 = 28자)
  var DEFAULT_BOARD = 'mdl_l0zb42xt97yp5w2e8vhb417p';
  var BOARD_KEY = 'mandalart2027.board.v1';
  var STATE_PREFIX = 'mandalart2027.v1:';
  var PAGE_FALLBACK = 'https://nkpine1115-del.github.io/mandalat-2026/';
  var RING_C = 2 * Math.PI * 52;
  var MAX_COUNT = 9999;

  var BLOCK_META = [
    { emoji: '🤖', name: 'AI' },
    { emoji: '💪', name: '건강' },
    { emoji: '💼', name: '경력' },
    { emoji: '👨‍👩‍👧', name: '가족' },
    { emoji: '🤝', name: '인간관계' },
    { emoji: '📚', name: '자기계발' },
    { emoji: '💰', name: '재테크' },
    { emoji: '🎨', name: '취미·여가' }
  ];

  /* 2027 기본(스타터) 템플릿 — 핵심 목표 1 + 세부 영역 8 × 실천 계획 8 = 64칸
     실천 계획: [제목, 목표 횟수, 메모] */
  var TEMPLATE_CORE = { title: '균형 잡힌 성장과 행복한 2027', memo: '' };
  var TEMPLATE_BLOCKS = [
    { title: 'AI', memo: '실무 활용 & 결과물 만들기', plans: [
      ['AI 업무 적용', 12, 'AI 툴 업무 적용 사례 1개씩 기록 (월 1회)'],
      ['프롬프트 정리', 20, '나만의 프롬프트·워크플로우 정리'],
      ['미니 웹앱 제작', 4, 'AI로 웹앱·자동화 도구 만들기 (분기 1개)'],
      ['트렌드 훑기', 52, 'AI 뉴스·새 모델 변화 확인 (주 1회)'],
      ['가족·육아 접목', 12, '아이 학습·일상에 AI 도구 활용 (월 1회)'],
      ['구독 최적화', 4, '유료 AI 구독 효용 점검·정리 (분기 1회)'],
      ['콘텐츠 실험', 6, '숏츠·이미지 등 생성형 AI 실험'],
      ['활용기 기록', 24, '실전 AI 활용 노하우 메모 남기기']
    ]},
    { title: '건강', memo: '체력 유지 & 기본 검진', plans: [
      ['유산소 운동', 150, '걷기·러닝 등 30분 이상 (주 3회)'],
      ['근력 운동', 100, '맨몸·홈트 등 20분 이상 (주 2회)'],
      ['정기 검진', 2, '건강검진·치과 스케일링 완료 (연 2건)'],
      ['수분 섭취', 250, '하루 물 1.5L 이상 마시기'],
      ['수면 리듬', 200, '밤 12시 전 취침·7시간 수면'],
      ['식습관 관리', 200, '야식·단 음료 줄이기 (주 4일)'],
      ['야외 스트레칭', 24, '주말 가벼운 산책·스트레칭 (월 2회)'],
      ['컨디션 체크', 4, '분기별 체중·체력 상태 점검']
    ]},
    { title: '경력', memo: '성과 관리 & 업무 시스템화', plans: [
      ['주간 리뷰', 52, '업무관리 보드 주간 점검'],
      ['반복업무 개선', 8, '템플릿·자동화로 잡무 줄이기 (분기 2건)'],
      ['선제 공유', 24, '상사·동료와 핵심 이슈 미리 공유 (월 2회)'],
      ['성과 정리', 4, '분기별 핵심 성과 한 장 요약'],
      ['직무 학습', 24, '업무 관련 강의·아티클 보기 (월 2회)'],
      ['마감 관리', 12, '주요 프로젝트 마감 지연 0건 (12개월)'],
      ['커리어 점검', 2, '방향성·이력서 업데이트 (연 2회)'],
      ['업계 스크랩', 12, '시장·경쟁사 동향 정리']
    ]},
    { title: '가족', memo: '함께하는 시간 & 아이 성장', plans: [
      ['주말 나들이', 24, '가족 외출·체험 활동 (월 2회)'],
      ['부부 데이트', 4, '아내와 둘만의 저녁·데이트 (분기 1회)'],
      ['학습 응원', 150, '아이 학습 플래너 함께 점검 (주 3회)'],
      ['책 읽기·대화', 200, '아이와 그림책·대화 20분 (주 4회)'],
      ['추억 앨범', 12, '가족 사진 월별 정리'],
      ['기념일 챙기기', 6, '생일·기념일 미리 준비'],
      ['집밥 한 끼', 24, '주말 식사 직접 차리기 (월 2회)'],
      ['계절 여행', 4, '계절별 가족 여행 다녀오기']
    ]},
    { title: '인간관계', memo: '오래 가는 인연 챙기기', plans: [
      ['양가 안부', 24, '부모님·양가 전화나 방문 (월 2회)'],
      ['먼저 연락', 24, '고마운 지인에게 안부 톡 (월 2회)'],
      ['친구 만남', 4, '오래된 친구 약속 잡기 (분기 1회)'],
      ['직장 네트워킹', 12, '동료와 커피·점심 티타임 (월 1회)'],
      ['경조사 관리', 12, '생일·경조사 챙기기'],
      ['경청 습관', 52, '대화할 때 질문 먼저 하기 (52주)'],
      ['소규모 모임', 2, '집 초대·편한 모임 열기'],
      ['관계 정리', 4, '소모적인 관계는 담백하게 거리두기']
    ]},
    { title: '자기계발', memo: '꾸준한 인풋과 아웃풋', plans: [
      ['독서 완독', 12, '분야 불문 한 달 한 권'],
      ['인사이트 노트', 52, '책·글 읽고 한 줄 기록'],
      ['강의 수강', 4, '관심 분야 온라인 강의·세미나'],
      ['외국어 노출', 150, '영어 표현 하루 15분 (주 3회)'],
      ['집중 루틴', 200, '아침·출퇴근 핵심 루틴 유지'],
      ['새 경험', 3, '낯선 분야 가볍게 체험해 보기'],
      ['반기 회고', 2, '상반기·연말 회고 작성'],
      ['기록 아카이브', 12, '2028년으로 이어질 기록 쌓기 (12개월)']
    ]},
    { title: '재테크', memo: '새는 돈 막기 & 꾸준히 모으기', plans: [
      ['가계 점검', 12, '월별 현금흐름·고정지출 확인'],
      ['구독 다이어트', 4, '안 쓰는 정기결제 정리 (분기 1회)'],
      ['자동 투자', 12, '저축·투자 자동이체 유지 (12개월)'],
      ['혜택·환급', 4, '세액공제·정부 지원금 챙기기'],
      ['포인트 최적화', 12, '카드 혜택·지역화폐 활용'],
      ['비상금 유지', 4, '비상금 목표액 점검'],
      ['경제 공부', 48, '경제·투자 뉴스나 리포트 읽기 (월 4회)'],
      ['숙고 소비', 24, '큰 지출 전 48시간 고민 후 결정']
    ]},
    { title: '취미·여가', memo: '지치지 않게 에너지 채우기', plans: [
      ['혼자 시간', 52, '나만의 휴식 1시간 확보 (주 1회)'],
      ['맛집·카페', 4, '분기별 가보고 싶은 곳 방문'],
      ['문화생활', 12, '영화·전시·공연 보기 (월 1회)'],
      ['소소한 취미', 52, '부담 없는 취미 꾸준히 (주 1회)'],
      ['디지털 디톡스', 52, '폰 내려놓는 저녁 보내기 (주 1회)'],
      ['사진 기록', 24, '일상의 좋아하는 순간 찍기'],
      ['무계획 휴식', 4, '아무 약속 없이 푹 쉬는 날 (분기 1회)'],
      ['버킷리스트', 2, '해 보고 싶던 일 실행']
    ]}
  ];

  /* 예전(2026-12 첫 배포) 기본 템플릿 지문 — 손대지 않은 옛 기본 보드/기기 저장소만
     새 기본 템플릿으로 옮겨요. 사용자가 고친 흔적이 하나라도 있으면 절대 건드리지 않아요. */
  var LEGACY_CORE = { title: '건강하고 든든한 2027', memo: '작은 실천을 매일 하나씩. 12월에 웃으며 돌아보는 한 해' };
  var LEGACY_BLOCKS = [
    { emoji: '💪', title: '건강', memo: '몸이 가벼워지는 해', plans: [['주 3회 30분 운동하기', 150], ['물 하루 2L 마시기', 300], ['밤 11시 전에 자기', 250], ['혈압·체중 기록하기', 52], ['건강검진 받기', 1], ['단 음료 끊기', 200], ['저녁 가볍게 먹기', 150], ['하루 10,000보 걷기', 150]] },
    { emoji: '💼', title: '커리어', memo: '성장이 기록되는 일', plans: [['업무 일지 매일 쓰기', 200], ['분기별 목표 점검하기', 4], ['업무 관련 책 6권 읽기', 6], ['새 강의·자격증 1개', 1], ['포트폴리오 정리하기', 2], ['상사·동료와 피드백 나누기', 12], ['집중 업무 시간 지키기', 200], ['연말 성과 정리하기', 1]] },
    { emoji: '💰', title: '재테크', memo: '돈이 새지 않는 구조 만들기', plans: [['매달 50만원 저축하기', 12], ['가계부 매주 쓰기', 52], ['구독·정기결제 점검하기', 4], ['비상금 3개월치 모으기', 12], ['연말정산 자료 정리하기', 1], ['카드 명세서 확인하기', 12], ['목돈 굴리기 공부하기', 12], ['보험 점검하기', 1]] },
    { emoji: '👨‍👩‍👧', title: '가족', memo: '함께하는 시간을 촘촘히', plans: [['주 1회 가족 나들이', 40], ['저녁 식사 함께하기', 200], ['아이 책 읽어주기', 150], ['배우자와 데이트하기', 24], ['가족 생일 챙기기', 6], ['가족 사진 정리하기', 4], ['주말 아침 같이 먹기', 40], ['가족 여행 다녀오기', 1]] },
    { emoji: '📚', title: '배움', memo: '머리에 새 지식 쌓기', plans: [['책 24권 읽기', 24], ['독서 노트 쓰기', 24], ['온라인 강의 수강하기', 12], ['영어 공부 매일 20분', 200], ['뉴스·기사 요약하기', 100], ['새로운 도구 배워보기', 6], ['독서 모임 참여하기', 12], ['연말 배움 정리하기', 1]] },
    { emoji: '🎨', title: '취미', memo: '나를 위한 즐거움', plans: [['사진으로 기록하기', 50], ['취미 장비 정리하기', 4], ['월 1회 전시·공연 보기', 12], ['그림·글쓰기 연습하기', 50], ['새 요리 배워보기', 6], ['음악 플레이리스트 정리', 12], ['주말 산책하기', 40], ['작은 결과물 만들기', 4]] },
    { emoji: '🤝', title: '관계', memo: '고마운 사람들과 더 자주', plans: [['부모님께 전화드리기', 100], ['친구에게 연락하기', 24], ['동료에게 고마움 표현하기', 50], ['모임 참석하기', 12], ['생일 축하 메시지 보내기', 12], ['좋은 사람 소개하기', 6], ['감사 문자 보내기', 50], ['연말 인사 나누기', 1]] },
    { emoji: '🧘', title: '마음', memo: '흔들려도 돌아오는 힘', plans: [['아침 5분 명상하기', 200], ['감사일기 3줄 쓰기', 200], ['하루 10분 혼자만의 시간', 200], ['주 1회 정리·휴식', 40], ['화날 때 3초 멈추기', 100], ['한 달 돌아보기', 12], ['스마트폰 줄이기', 100], ['일기 쓰기', 100]] }
  ];

  function isLegacyStarter(raw) {
    if (!raw || !raw.core || !Array.isArray(raw.blocks) || raw.blocks.length !== 8) return false;
    if (String(raw.core.title || '').trim() !== LEGACY_CORE.title) return false;
    if (String(raw.core.memo || '').trim() !== LEGACY_CORE.memo) return false;
    for (var k = 0; k < 8; k++) {
      var rb = raw.blocks[k] || {}, lb = LEGACY_BLOCKS[k];
      if (String(rb.title || '').trim() !== lb.title) return false;
      if (String(rb.memo || '').trim() !== lb.memo) return false;
      if (rb.emoji && rb.emoji !== lb.emoji) return false;
      if (!Array.isArray(rb.plans) || rb.plans.length !== 8) return false;
      for (var j = 0; j < 8; j++) {
        var rp = rb.plans[j] || {};
        if (String(rp.title || '').trim() !== lb.plans[j][0]) return false;
        if (Number(rp.target) !== lb.plans[j][1]) return false;
        if (Number(rp.count) !== 0 || rp.done) return false;
        if (String(rp.memo || '').trim() !== '') return false;
        if (rp.mode && rp.mode !== 'goal') return false;
      }
    }
    return true;
  }

  /* 3×3 안에서의 위치 → 실천 계획 번호 (가운데는 세부 목표 미러) */
  var PLAN_POS = [0, 1, 2, 3, 'M', 4, 5, 6, 7];
  var CORE_POS = [0, 1, 2, 3, 'C', 4, 5, 6, 7];
  var BLOCK_ORDER = [0, 1, 2, 3, 'C', 4, 5, 6, 7];

  /* 동기화 상태 표시 */
  var STATUS_UI = {
    connecting: { dot: '🔄', text: '연결 중…', cls: 'is-saving' },
    saving: { dot: '🔄', text: '동기화 중', cls: 'is-saving' },
    online: { dot: '🟢', text: '실시간 연결됨', cls: 'is-on' },
    offline: { dot: '⚪', text: '오프라인', cls: 'is-off' },
    error: { dot: '🔴', text: '연결 오류', cls: 'is-off' }
  };

  /* ---------------- 유틸 ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function clampInt(v, min, max) {
    var n = parseInt(v, 10);
    if (isNaN(n)) n = min;
    return Math.max(min, Math.min(max, n));
  }
  function str(v) { return typeof v === 'string' ? v.slice(0, 400) : (v == null ? '' : String(v).slice(0, 400)); }
  function isMobile() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 860px)').matches);
  }

  /* ---------------- 상태 모델 ---------------- */
  var state = null;
  var ui = { tab: 'c', mobileView: 'zone', flashKey: null, flashTimer: null };
  var modal = { type: null, k: -1, j: -1 };
  var sync = { boardId: '', clientId: '', ref: null, ready: false, status: 'off', timer: null, seenTs: 0 };
  var hadLocalState = false;
  var sheetToken = 0;
  var toastTimer = null;

  function blankPlan(k, j) {
    return { id: 'p' + k + '-' + j, title: '', memo: '', count: 0, target: 0, mode: 'goal', done: false, doneAuto: false, doneAt: '' };
  }
  function makeBlank() {
    var st = { v: 1, year: YEAR, core: { title: '', memo: '' }, blocks: [], updatedAt: Date.now() };
    for (var k = 0; k < 8; k++) {
      var plans = [];
      for (var j = 0; j < 8; j++) plans.push(blankPlan(k, j));
      st.blocks.push({ emoji: BLOCK_META[k].emoji, title: '', memo: '', plans: plans });
    }
    return st;
  }
  function makeTemplate() {
    var st = makeBlank();
    st.core.title = TEMPLATE_CORE.title;
    st.core.memo = TEMPLATE_CORE.memo;
    for (var k = 0; k < 8; k++) {
      var def = TEMPLATE_BLOCKS[k], b = st.blocks[k];
      b.emoji = BLOCK_META[k].emoji;
      b.title = def.title;
      b.memo = def.memo;
      for (var j = 0; j < 8; j++) {
        b.plans[j].title = def.plans[j][0];
        b.plans[j].target = def.plans[j][1];
        b.plans[j].memo = def.plans[j][2] || '';
        b.plans[j].mode = 'goal';
      }
    }
    return st;
  }
  function normalize(raw) {
    raw = raw || {};
    var st = {
      v: 1, year: YEAR,
      core: { title: str(raw.core && raw.core.title), memo: str(raw.core && raw.core.memo) },
      blocks: [],
      updatedAt: Number(raw.updatedAt) || Date.now()
    };
    for (var k = 0; k < 8; k++) {
      var rb = (raw.blocks && raw.blocks[k]) || {};
      var b = {
        emoji: str(rb.emoji).slice(0, 8) || BLOCK_META[k].emoji,
        title: str(rb.title),
        memo: str(rb.memo),
        plans: []
      };
      for (var j = 0; j < 8; j++) {
        var rp = (rb.plans && rb.plans[j]) || {};
        b.plans.push({
          id: 'p' + k + '-' + j,
          title: str(rp.title),
          memo: str(rp.memo),
          count: clampInt(rp.count, 0, MAX_COUNT),
          target: clampInt(rp.target, 0, MAX_COUNT),
          mode: rp.mode === 'count' ? 'count' : 'goal',
          done: !!rp.done,
          doneAuto: !!rp.doneAuto,
          doneAt: str(rp.doneAt).slice(0, 10)
        });
      }
      st.blocks.push(b);
    }
    return st;
  }

  /* ---------------- 계산 ---------------- */
  function planPct(p) {
    if (p.done) return 100;
    if (p.mode === 'goal' && p.target > 0) {
      return Math.max(0, Math.min(99, Math.round(p.count / p.target * 100)));
    }
    return 0;
  }
  function isActive(p) {
    return !!(p.title.trim() || p.memo.trim() || p.count > 0 || p.done);
  }
  // 목표 횟수에 닿으면 자동 완료, 목표 아래로 내려가면(자동 완료였을 때만) 자동으로 풀기
  function syncAuto(p) {
    if (p.mode !== 'goal' || p.target <= 0) return '';
    if (p.count >= p.target && !p.done) {
      p.done = true; p.doneAuto = true; p.doneAt = todayStr();
      return 'done';
    }
    if (p.count < p.target && p.done && p.doneAuto) {
      p.done = false; p.doneAuto = false; p.doneAt = '';
      return 'undone';
    }
    return '';
  }
  function blockStats(k) {
    var b = state.blocks[k], sum = 0, active = 0, done = 0, count = 0;
    for (var j = 0; j < 8; j++) {
      var p = b.plans[j];
      count += p.count;
      if (p.done) done++;
      if (isActive(p)) { active++; sum += planPct(p); }
    }
    return { pct: active ? Math.round(sum / active) : 0, active: active, done: done, count: count };
  }
  function totals() {
    var sum = 0, active = 0, done = 0, count = 0;
    for (var k = 0; k < 8; k++) {
      for (var j = 0; j < 8; j++) {
        var p = state.blocks[k].plans[j];
        count += p.count;
        if (p.done) done++;
        if (isActive(p)) { active++; sum += planPct(p); }
      }
    }
    return { pct: active ? Math.round(sum / active) : 0, active: active, done: done, count: count };
  }

  /* ---------------- 렌더: 셀 ---------------- */
  function planCellHtml(k, j, ctx) {
    var p = state.blocks[k].plans[j];
    var active = isActive(p);
    var pct = planPct(p);
    var cls = 'cell plan k' + k + ' ctx-' + ctx;
    if (!active) cls += ' empty';
    if (p.done) cls += ' done';
    if (ui.flashKey === k + '-' + j) cls += ' bump';
    var attrs = ' data-kind="plan" data-block="' + k + '" data-plan="' + j + '" role="button" tabindex="0"';
    if (!active) {
      return '<div class="' + cls + '"' + attrs + ' aria-label="빈 실천 계획 칸 — 눌러서 추가">' +
        '<span class="c-plus" aria-hidden="true">+</span><span class="c-empty-label">계획 추가</span></div>';
    }
    var countTxt = (p.mode === 'goal' && p.target > 0) ? (p.count + '/' + p.target) : (p.count + '회');
    return '<div class="' + cls + '"' + attrs + ' aria-label="실천 계획 ' + esc(p.title || '제목 없음') + '">' +
      '<div class="c-title">' + esc(p.title || '(제목 없음)') + '</div>' +
      '<div class="c-meta"><span class="c-count">' + countTxt + '</span><span class="c-pct">' + pct + '%</span></div>' +
      '<div class="c-bar"><i style="width:' + pct + '%"></i></div>' +
      (p.done ? '<span class="c-check" title="완료' + (p.doneAt ? ' · ' + esc(p.doneAt) : '') + '">✓</span>' : '') +
      '<button type="button" class="quick" data-quick="1" title="한 번 실천 기록 (+1)" aria-label="' + esc(p.title || '실천 계획') + ' 한 번 실천 +1">+1</button>' +
      '</div>';
  }

  function subgoalCellHtml(k, ctx) {
    var b = state.blocks[k], st = blockStats(k);
    var has = !!b.title.trim();
    var cls = 'cell subgoal k' + k + (has ? '' : ' empty') + (st.done === 8 && st.active ? ' done' : '');
    return '<div class="' + cls + '" role="button" tabindex="0" data-kind="subgoal" data-block="' + k + '" aria-label="세부 목표 ' + esc(b.title || '비어 있음') + '">' +
      '<div class="c-title"><span class="c-emoji" aria-hidden="true">' + esc(b.emoji) + '</span><span class="c-sub-name">' + esc(b.title || '세부 목표 ' + (k + 1)) + '</span></div>' +
      '<div class="c-meta"><span class="c-count">' + st.pct + '%</span><span class="c-pct">' + st.done + '/8</span></div>' +
      '<div class="c-bar"><i style="width:' + st.pct + '%"></i></div>' +
      (st.done === 8 && st.active ? '<span class="c-check" title="세부 목표 완료">✓</span>' : '') +
      (ctx === 'zone' ? '<button type="button" class="c-go" data-gozone="' + k + '" title="이 구역 크게 보기" aria-label="' + esc(b.title || ('세부 목표 ' + (k + 1))) + ' 구역 크게 보기">›</button>' : '') +
      '</div>';
  }

  function mirrorCellHtml(k, ctx) {
    var b = state.blocks[k], st = blockStats(k);
    var has = !!b.title.trim();
    var cls = 'cell mirror k' + k + (has ? '' : ' empty') + (st.done === 8 && st.active ? ' done' : '');
    return '<div class="' + cls + '" role="button" tabindex="0" data-kind="subgoal" data-block="' + k + '" aria-label="세부 목표 ' + esc(b.title || '비어 있음') + '">' +
      '<span class="c-tiny">세부 목표</span>' +
      '<div class="c-title"><span class="c-emoji" aria-hidden="true">' + esc(b.emoji) + '</span><span class="c-sub-name">' + esc(b.title || '세부 목표 ' + (k + 1)) + '</span></div>' +
      '<div class="c-meta"><span class="c-count">' + st.pct + '%</span></div>' +
      '<div class="c-bar"><i style="width:' + st.pct + '%"></i></div>' +
      (st.done === 8 && st.active ? '<span class="c-check" title="세부 목표 완료">✓</span>' : '') +
      '</div>';
  }

  function coreCellHtml() {
    var t = totals();
    var has = !!state.core.title.trim();
    return '<div class="cell core' + (has ? '' : ' empty') + '" role="button" tabindex="0" data-kind="core" aria-label="2027 핵심 목표">' +
      '<span class="c-tiny">2027 핵심 목표</span>' +
      '<div class="c-core-title">' + esc(state.core.title || '핵심 목표를 적어 주세요') + '</div>' +
      '<div class="c-core-meta">전체 ' + t.pct + '% · 완료 ' + t.done + '/64</div>' +
      '</div>';
  }

  function outerBlockHtml(k, ctx) {
    var html = '<div class="block k' + k + (ctx === 'zone' ? ' zone-block' : '') + '">';
    for (var i = 0; i < 9; i++) {
      html += PLAN_POS[i] === 'M' ? mirrorCellHtml(k, ctx) : planCellHtml(k, PLAN_POS[i], ctx);
    }
    return html + '</div>';
  }
  function centerBlockHtml(ctx) {
    var html = '<div class="block center' + (ctx === 'zone' ? ' zone-block' : '') + '">';
    for (var i = 0; i < 9; i++) {
      html += CORE_POS[i] === 'C' ? coreCellHtml() : subgoalCellHtml(CORE_POS[i], ctx);
    }
    return html + '</div>';
  }

  /* ---------------- 렌더: 대시보드 ---------------- */
  function renderDashboard() {
    var t = totals();
    var off = RING_C * (1 - t.pct / 100);
    var html = '<div class="dash-main">' +
      '<div class="ring-item"><div class="ring-box">' +
        '<svg class="ring-svg" viewBox="0 0 120 120" aria-hidden="true">' +
          '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#57B894"/><stop offset="1" stop-color="#2F4E86"/>' +
          '</linearGradient></defs>' +
          '<circle class="ring-track" cx="60" cy="60" r="52"/>' +
          '<circle class="ring-fill" cx="60" cy="60" r="52" stroke-dasharray="' + RING_C.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/>' +
        '</svg>' +
        '<div class="ring-center"><b>' + t.pct + '</b><span>%</span></div>' +
      '</div><div class="ring-cap">2027 전체 달성률</div></div>' +
      '<div class="stats">' +
        '<div class="stat"><span>완료한 실천 계획</span><b>' + t.done + '<small>/64</small></b></div>' +
        '<div class="stat"><span>총 누적 실천 횟수</span><b>' + t.count + '<small>회</small></b></div>' +
        '<div class="stat"><span>작성한 실천 계획</span><b>' + t.active + '<small>/64</small></b></div>' +
      '</div>' +
      '</div><div class="dash-blocks">';
    for (var k = 0; k < 8; k++) {
      var b = state.blocks[k], st = blockStats(k);
      var nm = b.title.trim() || ('세부 목표 ' + (k + 1));
      html += '<button type="button" class="bstat k' + k + '" data-bstat="' + k + '" title="' + esc(nm) + ' — 눌러서 ' + (isMobile() ? '구역 열기' : '편집') + '">' +
        '<span class="bstat-top"><i class="dot" aria-hidden="true"></i><span class="bstat-name">' + esc(b.emoji) + ' ' + esc(nm) + '</span><b class="bstat-pct">' + st.pct + '%</b></span>' +
        '<span class="bar"><i style="width:' + st.pct + '%"></i></span>' +
        '</button>';
    }
    html += '</div>';
    $('dash').innerHTML = html;
    $('printSummary').textContent = '2027 만다라트 계획표 · 전체 달성률 ' + t.pct + '% · 완료 ' + t.done + '/64 · 총 실천 ' + t.count + '회';
  }

  /* ---------------- 렌더: PC 보드 ---------------- */
  function renderBoardPc() {
    var html = '';
    for (var i = 0; i < 9; i++) {
      html += BLOCK_ORDER[i] === 'C' ? centerBlockHtml('pc') : outerBlockHtml(BLOCK_ORDER[i], 'pc');
    }
    $('boardPc').innerHTML = html;
  }

  /* ---------------- 렌더: 모바일 ---------------- */
  function renderZoneTabs() {
    var t = totals();
    var html = '<button type="button" class="ztab zcenter' + (ui.tab === 'c' ? ' on' : '') + '" data-tab="c" role="tab" aria-selected="' + (ui.tab === 'c' ? 'true' : 'false') + '">' +
      '<span class="zt-emoji" aria-hidden="true">🧭</span><span class="zt-name">중앙</span><span class="zt-pct">' + t.pct + '%</span></button>';
    for (var k = 0; k < 8; k++) {
      var b = state.blocks[k], st = blockStats(k);
      html += '<button type="button" class="ztab k' + k + (ui.tab === k ? ' on' : '') + '" data-tab="' + k + '" role="tab" aria-selected="' + (ui.tab === k ? 'true' : 'false') + '">' +
        '<span class="zt-emoji" aria-hidden="true">' + esc(b.emoji) + '</span>' +
        '<span class="zt-name">' + esc(b.title.trim() || ('세부목표 ' + (k + 1))) + '</span>' +
        '<span class="zt-pct">' + st.pct + '%</span></button>';
    }
    $('zoneTabs').innerHTML = html;
  }

  function renderZone() {
    var el = $('zoneView');
    if (ui.tab === 'c') {
      var t = totals();
      el.innerHTML = '<section class="zone zcenter">' +
        '<div class="zone-head">' +
          '<span class="zone-kicker">2027 핵심 목표 · 중앙 3×3</span>' +
          '<h2 class="zone-title">' + esc(state.core.title || '핵심 목표를 적어 주세요') + '</h2>' +
          (state.core.memo ? '<p class="zone-memo">' + esc(state.core.memo) + '</p>' : '') +
          '<div class="zone-stats"><span>전체 달성률 <b>' + t.pct + '%</b></span><span>완료 <b>' + t.done + '/64</b></span><span>총 실천 <b>' + t.count + '회</b></span></div>' +
        '</div>' +
        centerBlockHtml('zone') +
        '<button type="button" class="zone-edit" data-edit="core">✎ 핵심 목표 수정</button>' +
        '</section>';
      return;
    }
    var k = ui.tab, b = state.blocks[k], st = blockStats(k);
    el.innerHTML = '<section class="zone k' + k + '">' +
      '<div class="zone-head">' +
        '<span class="zone-kicker">세부 목표 ' + (k + 1) + ' / 8</span>' +
        '<h2 class="zone-title"><span class="c-emoji" aria-hidden="true">' + esc(b.emoji) + '</span>' + esc(b.title.trim() || '세부 목표를 적어 주세요') + '</h2>' +
        (b.memo ? '<p class="zone-memo">' + esc(b.memo) + '</p>' : '') +
        '<div class="zone-stats"><span>구역 달성률 <b>' + st.pct + '%</b></span><span>완료 <b>' + st.done + '/8</b></span><span>총 실천 <b>' + st.count + '회</b></span></div>' +
      '</div>' +
      outerBlockHtml(k, 'zone') +
      '<button type="button" class="zone-edit" data-edit="sub" data-block="' + k + '">✎ 세부 목표 이름·메모 수정</button>' +
      '</section>';
  }

  function miniPlanCell(p, k, j) {
    var active = isActive(p), pct = planPct(p);
    var cls = 'mcell' + (p.done ? ' mm-done' : '') + (active ? '' : ' mm-empty');
    var label = (p.title || '빈 실천 계획') + (active ? ' · ' + pct + '%' : '') + ' — 눌러서 편집';
    var inner = p.done ? '<em>✓</em>' : (pct > 0 ? '<i style="height:' + pct + '%"></i>' : '');
    return '<div class="' + cls + '" role="button" tabindex="-1" data-kind="plan" data-block="' + k + '" data-plan="' + j + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + inner + '</div>';
  }
  function renderMini() {
    var html = '<div class="mini-head"><b>9×9 전체 미니맵</b><span>칸을 누르면 바로 편집 · 색이 진할수록 진행률이 높아요</span></div><div class="mini-board">';
    for (var i = 0; i < 9; i++) {
      var which = BLOCK_ORDER[i];
      if (which === 'C') {
        html += '<div class="mblock center">';
        for (var a = 0; a < 9; a++) {
          var q = CORE_POS[a];
          if (q === 'C') {
            html += '<div class="mcell mm-core" role="button" tabindex="-1" data-kind="core" aria-label="2027 핵심 목표 — 눌러서 편집" title="2027 핵심 목표"><em>★</em></div>';
          } else {
            var bb = state.blocks[q];
            var sl = '세부 목표 · ' + (bb.title || ('세부 목표 ' + (q + 1))) + ' — 눌러서 편집';
            html += '<div class="mcell mm-sub" role="button" tabindex="-1" data-kind="subgoal" data-block="' + q + '" aria-label="' + esc(sl) + '" title="' + esc(sl) + '">' + esc(bb.emoji) + '</div>';
          }
        }
        html += '</div>';
      } else {
        var k = which;
        html += '<div class="mblock k' + k + '">';
        for (var pI = 0; pI < 9; pI++) {
          if (PLAN_POS[pI] === 'M') {
            var b = state.blocks[k], st = blockStats(k);
            var ml = '세부 목표 · ' + (b.title || ('세부 목표 ' + (k + 1))) + ' (' + st.pct + '%) — 눌러서 편집';
            html += '<div class="mcell mm-mirror" role="button" tabindex="-1" data-kind="subgoal" data-block="' + k + '" aria-label="' + esc(ml) + '" title="' + esc(ml) + '">' + esc(b.emoji) + '</div>';
          } else {
            html += miniPlanCell(state.blocks[k].plans[PLAN_POS[pI]], k, PLAN_POS[pI]);
          }
        }
        html += '</div>';
      }
    }
    html += '</div>';
    $('miniView').innerHTML = html;
  }

  function renderMobile() {
    if (!state) return;
    var mini = ui.mobileView === 'minimap';
    var wrap = $('zoneTabsWrap');
    if (wrap) wrap.style.display = mini ? 'none' : '';
    var zv = $('zoneView'), mv = $('miniView');
    if (zv) zv.hidden = mini;
    if (mv) mv.hidden = !mini;
    if (mini) renderMini();
    else { renderZoneTabs(); renderZone(); }
    var tip = $('mobileTip');
    if (tip) {
      tip.innerHTML = mini
        ? '칸을 누르면 바로 편집'
        : '누르면 편집 · <b>+1</b>로 기록';
    }
    var seg = $('viewSeg');
    if (seg) {
      var btns = seg.querySelectorAll('button[data-view]');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].dataset.view === ui.mobileView;
        btns[i].classList.toggle('on', on);
        btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
  }

  function renderFoot() {
    var el = $('foot');
    if (!el) return;
    el.innerHTML = '<span>보드 <code>' + esc(sync.boardId) + '</code></span>' +
      '<span>기록은 이 브라우저와 내 보드(Firebase)에만 저장돼요</span>' +
      '<span>2027 만다라트 계획표</span>';
  }

  function renderAll() {
    if (!state) return;
    renderDashboard();
    renderBoardPc();
    renderMobile();
    renderFoot();
  }

  /* ---------------- 저장 & 실시간 동기화 ---------------- */
  function writeLocal() {
    try { localStorage.setItem(STATE_PREFIX + sync.boardId, JSON.stringify(state)); } catch (e) { /* 저장소가 꽉 찼거나 막혀도 계속 */ }
  }
  function loadLocal() {
    try {
      var raw = localStorage.getItem(STATE_PREFIX + sync.boardId);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function cleanBoardId(id) {
    return String(id || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 64);
  }
  function makeBoardId() {
    var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    var buf = new Uint8Array(24);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
    else for (var i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
    var out = 'mdl_';
    for (var j = 0; j < buf.length; j++) out += chars.charAt(buf[j] % chars.length);
    return out;
  }
  // 보드 코드 정하기: ① 주소의 ?b= ② 이 기기에 저장해 둔 보드 ③ 기본 보드
  function resolveBoardId() {
    var fromUrl = '';
    try { fromUrl = cleanBoardId(new URLSearchParams(location.search).get('b')); } catch (e) { fromUrl = ''; }
    if (fromUrl) {
      // 검증용 테스트 보드는 기본 보드로 저장하지 않아요.
      if (fromUrl.indexOf('mdl_test_') !== 0) {
        try { localStorage.setItem(BOARD_KEY, fromUrl); } catch (e) { /* 무시 */ }
      }
      return fromUrl;
    }
    var saved = '';
    try { saved = cleanBoardId(localStorage.getItem(BOARD_KEY)); } catch (e) { saved = ''; }
    return saved || DEFAULT_BOARD;
  }

  function pageBase() {
    if (/^https?:/.test(location.protocol)) return location.origin + location.pathname;
    return PAGE_FALLBACK;
  }
  function boardLink() {
    return pageBase() + '?b=' + encodeURIComponent(sync.boardId);
  }

  function setSyncStatus(kind) {
    if (!STATUS_UI[kind]) kind = 'offline';
    sync.status = kind;
    var u = STATUS_UI[kind];
    var el = $('syncBadge');
    if (el) {
      el.classList.remove('is-on', 'is-saving', 'is-off');
      el.classList.add(u.cls);
      var d = el.querySelector('.sync-dot'), t = el.querySelector('.sync-text');
      if (d) d.textContent = u.dot;
      if (t) t.textContent = u.text;
    }
    updateSyncPanelState();
  }
  function updateSyncPanelState() {
    var box = $('syncCardState');
    if (!box) return;
    var u = STATUS_UI[sync.status] || STATUS_UI.offline;
    var sub = '이 기기 저장소에만 저장하고 있어요';
    if (sync.status === 'online') sub = 'PC와 폰이 같은 보드를 함께 봐요';
    else if (sync.status === 'saving') sub = '변경 내용을 보드에 저장하고 있어요';
    else if (sync.status === 'error') sub = '잠시 후 다시 시도해 주세요';
    else if (sync.status === 'connecting') sub = '보드에 연결하고 있어요';
    box.innerHTML = '<span class="sync-dot" aria-hidden="true">' + u.dot + '</span> ' + u.text + ' <span class="sync-sub">' + sub + '</span>';
  }

  function schedulePush() {
    if (!sync.ref) return;
    clearTimeout(sync.timer);
    setSyncStatus('saving');
    sync.timer = setTimeout(pushNow, 250);
  }
  // 이 기기의 보드를 통째로 올려요. (마지막에 쓴 기기가 이김)
  function pushNow() {
    if (!sync.ref) return;
    clearTimeout(sync.timer);
    var ts = Date.now();
    sync.seenTs = ts;
    setSyncStatus('saving');
    try {
      sync.ref.set({ v: 1, ts: ts, src: sync.clientId, at: new Date(ts).toISOString(), data: state })
        .then(function () { if (sync.status === 'saving') setSyncStatus('online'); })
        .catch(function () { setSyncStatus('error'); });
    } catch (e) { setSyncStatus('error'); }
  }

  function applyCloud(data, ts, first) {
    sync.seenTs = ts;
    state = normalize(data);
    writeLocal();
    renderAll();
    setSyncStatus('online');
    if (!first) {
      if (modal.type === 'plan') updatePlanModal();
      toast('🔄 다른 기기와 맞췄어요');
    }
  }

  function onCloudValue(snap) {
    var val = snap.val();
    var first = !sync.ready;
    sync.ready = true;

    // 보드가 비어 있어요 → 이 기기의 내용(없으면 예시 템플릿)을 먼저 올려요.
    if (!val || !val.data) {
      writeLocal();
      pushNow();
      return;
    }
    // 손대지 않은 옛 기본 템플릿이면 새 기본 템플릿으로 바꿔 올려요.
    if (isLegacyStarter(val.data)) {
      if (isLegacyStarter(state)) { state = makeTemplate(); renderAll(); }
      writeLocal();
      pushNow();
      return;
    }
    var ts = Number(val.ts) || 0;

    // 내가 보낸 내용이 되돌아온 것
    if (val.src === sync.clientId) {
      if (ts > sync.seenTs) sync.seenTs = ts;
      if (sync.status === 'saving') setSyncStatus('online');
      return;
    }
    if (!first && ts <= sync.seenTs) return;

    // 처음 열었을 때, 이 기기에 저장된 내용이 클라우드보다 더 최근이면 그 내용을 올려요.
    if (first && hadLocalState && (Number(state.updatedAt) || 0) > ts) {
      pushNow();
      return;
    }
    applyCloud(val.data, ts, first);
  }

  function startSync() {
    sync.clientId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    setSyncStatus('connecting');

    if (!(window.firebase && typeof window.firebase.database === 'function')) {
      setSyncStatus('offline');
      return;
    }
    try {
      if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE_CONFIG);
      var db = window.firebase.database();
      sync.ref = db.ref('planners/' + sync.boardId);

      db.ref('.info/connected').on('value', function (s) {
        if (!s.val()) setSyncStatus('offline');
        else if (sync.status === 'offline' || sync.status === 'connecting') setSyncStatus(sync.ready ? 'online' : 'connecting');
      });

      sync.ref.on('value', function (snap) {
        try { onCloudValue(snap); } catch (e) { /* 동기화 오류는 앱을 멈추지 않아요 */ }
      }, function (err) {
        setSyncStatus('error');
        if (window.console) console.warn('[sync]', err && err.code);
      });
    } catch (e) {
      setSyncStatus('offline');
    }
  }

  /* ---------------- 토스트 · 복사 ---------------- */
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2300);
  }
  function copyAny(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); })
        .catch(function () { copyFallback(text, okMsg); });
    } else copyFallback(text, okMsg);
  }
  function copyFallback(text, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.setAttribute('readonly', '');
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    toast(ok ? okMsg : '주소창에 직접 붙여넣을 수 있게 링크를 확인해 주세요.');
  }

  /* ---------------- 편집 후 공통 처리 ---------------- */
  function afterEdit() {
    state.updatedAt = Date.now();
    writeLocal();
    renderAll();
    schedulePush();
  }

  /* ---------------- 셀 클릭 ---------------- */
  function scrollToBoard() {
    if (!isMobile()) return;
    var el = $('mobileBoard');
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.pageYOffset - 8;
    try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
  }
  function openMiniCell(el) {
    var kind = el.dataset.kind;
    if (kind === 'plan') openPlanModal(Number(el.dataset.block), Number(el.dataset.plan));
    else if (kind === 'subgoal') openSubModal(Number(el.dataset.block));
    else if (kind === 'core') openCoreModal();
  }
  function openCell(el) {
    var kind = el.dataset.kind;
    if (kind === 'plan') {
      openPlanModal(Number(el.dataset.block), Number(el.dataset.plan));
    } else if (kind === 'subgoal') {
      openSubModal(Number(el.dataset.block));
    } else if (kind === 'core') {
      openCoreModal();
    }
  }
  function quickAdd(k, j) {
    var p = state.blocks[k] && state.blocks[k].plans[j];
    if (!p) return;
    p.count = clampInt(p.count + 1, 0, MAX_COUNT);
    var ev = syncAuto(p);
    ui.flashKey = k + '-' + j;
    afterEdit();
    if (modal.type === 'plan' && modal.k === k && modal.j === j) updatePlanModal();
    var nm = p.title || '실천 계획';
    if (ev === 'done') toast('🎉 ' + nm + ' — 목표 횟수 달성! 자동 완료됐어요');
    else toast('+1 · ' + nm + ' (' + p.count + (p.mode === 'goal' && p.target > 0 ? '/' + p.target : '회') + ')');
    clearTimeout(ui.flashTimer);
    ui.flashTimer = setTimeout(function () { ui.flashKey = null; }, 500);
  }

  /* ---------------- 모달 공통 ---------------- */
  var backdrop = $('backdrop'), sheet = $('sheet'), sheetBody = $('sheetBody');

  function openSheet(html, cls) {
    sheetToken++;
    sheetBody.innerHTML = html;
    sheet.className = 'sheet' + (cls ? ' ' + cls : '');
    sheet.scrollTop = 0;
    backdrop.hidden = false;
    // 다음 프레임에 show를 붙여 전환 애니메이션이 보이게 해요.
    requestAnimationFrame(function () { backdrop.classList.add('show'); });
    document.body.classList.add('no-scroll');
  }
  function closeSheet() {
    backdrop.classList.remove('show');
    document.body.classList.remove('no-scroll');
    modal = { type: null, k: -1, j: -1 };
    var tk = sheetToken;
    setTimeout(function () {
      if (sheetToken === tk && !backdrop.classList.contains('show')) {
        backdrop.hidden = true;
        sheetBody.innerHTML = '';
      }
    }, 200);
  }
  function focusTitle() {
    var inp = $('edTitle');
    if (!inp) return;
    if (!isMobile()) {
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { /* 무시 */ }
    } else {
      try { sheet.focus({ preventScroll: true }); } catch (e) { sheet.focus(); }
    }
  }
  function currentPlan() {
    if (modal.type !== 'plan') return null;
    var b = state.blocks[modal.k];
    return b ? b.plans[modal.j] : null;
  }

  /* ---------------- 실천 계획 모달 ---------------- */
  function openPlanModal(k, j) {
    modal = { type: 'plan', k: k, j: j };
    var p = state.blocks[k].plans[j], b = state.blocks[k];
    openSheet(
      '<div class="sheet-head"><div class="kicker" id="sheetLabel"><span>실천 계획</span><span>·</span><b>' + esc(b.emoji) + ' ' + esc(b.title.trim() || ('세부 목표 ' + (k + 1))) + '</b></div>' +
        '<button type="button" class="xbtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="sheet-body">' +
        '<input id="edTitle" class="title-input" type="text" maxlength="60" placeholder="실천 계획 제목" autocomplete="off" value="' + esc(p.title) + '">' +
        '<textarea id="edMemo" class="memo-input" rows="2" maxlength="240" placeholder="메모 — 언제, 어떻게 실천할지 적어 보세요">' + esc(p.memo) + '</textarea>' +
        '<div class="tracker" id="planTracker">' +
          '<div class="seg" role="tablist" aria-label="목표 방식">' +
            '<button type="button" data-mode="goal" role="tab">목표 횟수</button>' +
            '<button type="button" data-mode="count" role="tab">누적만 세기</button>' +
          '</div>' +
          '<div class="counter">' +
            '<button type="button" class="step" data-step="-1" aria-label="1회 빼기">−</button>' +
            '<div class="count-wrap"><input id="edCount" class="count-input" type="number" inputmode="numeric" min="0" max="9999" value="' + p.count + '" aria-label="현재 실천 횟수"><span class="count-target" id="countTarget"></span></div>' +
            '<button type="button" class="step step-plus" data-step="1" aria-label="1회 추가">＋</button>' +
          '</div>' +
          '<div class="pct-row"><span>달성률</span><b id="livePct">0%</b></div>' +
          '<div class="pbar"><i id="liveBar" style="width:0%"></i></div>' +
          '<div class="target-row" id="targetRow"><label for="edTarget">목표 횟수</label><div class="num-wrap"><input id="edTarget" type="number" inputmode="numeric" min="1" max="9999" value="' + (p.target > 0 ? p.target : 10) + '"><span>회</span></div></div>' +
          '<button type="button" class="done-toggle" id="doneToggle"></button>' +
          '<p class="hint" id="planHint"></p>' +
        '</div>' +
        '<div class="sheet-foot"><button type="button" class="ghost danger" id="planClear">이 칸 비우기</button><button type="button" class="ghost mobile-only-btn" data-goto-zone="plan">이 구역 크게 보기 →</button><button type="button" class="primary" data-close>완료</button></div>' +
      '</div>',
      'k' + k
    );
    if (p.mode === 'goal' && p.target < 1) p.target = 10;
    updatePlanModal();
    focusTitle();
  }

  function updatePlanModal() {
    var p = currentPlan();
    if (!p) return;
    var tracker = $('planTracker');
    if (!tracker) return;
    var isCount = p.mode === 'count';
    tracker.classList.toggle('is-count', isCount);
    var segs = tracker.querySelectorAll('[data-mode]');
    for (var i = 0; i < segs.length; i++) {
      var on = segs[i].dataset.mode === p.mode;
      segs[i].classList.toggle('on', on);
      segs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var edCount = $('edCount');
    if (edCount && document.activeElement !== edCount) edCount.value = p.count;
    var edTarget = $('edTarget');
    if (edTarget && document.activeElement !== edTarget) edTarget.value = p.target > 0 ? p.target : '';
    var ct = $('countTarget');
    if (ct) ct.textContent = isCount ? '회' : '/ ' + (p.target > 0 ? p.target : 0) + '회';
    var pct = planPct(p);
    var lp = $('livePct');
    if (lp) { lp.textContent = pct + '%'; lp.style.color = p.done ? 'var(--ok)' : ''; }
    var lb = $('liveBar');
    if (lb) lb.style.width = pct + '%';
    var dt = $('doneToggle');
    if (dt) {
      dt.classList.toggle('is-done', !!p.done);
      dt.innerHTML = p.done
        ? '<span>✅ 완료됨' + (p.doneAt ? ' · ' + esc(p.doneAt) : '') + (p.doneAuto ? ' · 목표 달성 자동 체크' : '') + '</span><small>다시 누르면 취소</small>'
        : '<span>⬜ 완료로 표시</span><small>직접 체크해 완료일을 기록해요</small>';
    }
    var hint = '';
    if (p.done && p.doneAuto) hint = '🎉 목표 횟수 ' + p.target + '회를 채워 자동으로 완료됐어요. 횟수를 줄이면 자동으로 풀려요.';
    else if (isCount) hint = p.done ? '누적만 세는 모드예요. 완료 체크로 100%를 표시해요.' : '목표 없이 횟수만 쌓는 모드예요. 완료로 표시하기 전까지 달성률은 0%예요.';
    else if (p.done) hint = p.doneAt ? '완료일 ' + p.doneAt + '에 완료로 표시했어요.' : '완료로 표시했어요.';
    else if (p.target <= 1) hint = '한 번 실천하면 목표를 채워 자동으로 완료돼요.';
    else if (p.target - p.count > 0) hint = '실천할 때마다 +1 — ' + (p.target - p.count) + '회 남았어요.';
    else hint = '목표 횟수를 채웠어요!';
    var ph = $('planHint');
    if (ph) ph.textContent = hint;
  }

  function setPlanCount(next) {
    var p = currentPlan();
    if (!p) return;
    p.count = clampInt(next, 0, MAX_COUNT);
    var ev = syncAuto(p);
    afterEdit();
    updatePlanModal();
    if (ev === 'done') toast('🎉 목표 횟수를 채워 자동으로 완료됐어요!');
    else if (ev === 'undone') toast('횟수가 목표보다 적어져 자동 완료가 풀렸어요');
  }
  function togglePlanDone() {
    var p = currentPlan();
    if (!p) return;
    p.done = !p.done;
    p.doneAuto = false;
    p.doneAt = p.done ? todayStr() : '';
    afterEdit();
    updatePlanModal();
    toast(p.done ? '✅ 완료로 표시했어요' : '완료를 풀었어요');
  }
  function setPlanMode(mode) {
    var p = currentPlan();
    if (!p || p.mode === mode) return;
    p.mode = mode;
    if (mode === 'goal' && p.target < 1) p.target = 10;
    var ev = syncAuto(p);
    afterEdit();
    updatePlanModal();
    if (ev === 'done') toast('🎉 목표 횟수를 채워 자동으로 완료됐어요!');
  }
  function clearPlan() {
    var p = currentPlan();
    if (!p) return;
    if (!window.confirm('이 실천 계획의 제목·메모·횟수·완료 기록을 모두 지울까요?')) return;
    p.title = ''; p.memo = ''; p.count = 0; p.target = 0; p.mode = 'goal';
    p.done = false; p.doneAuto = false; p.doneAt = '';
    afterEdit();
    closeSheet();
    toast('🧹 칸을 비웠어요');
  }

  /* ---------------- 세부 목표 모달 ---------------- */
  function openSubModal(k) {
    modal = { type: 'sub', k: k, j: -1 };
    var b = state.blocks[k], st = blockStats(k);
    var plans = '';
    for (var j = 0; j < 8; j++) {
      var p = b.plans[j], active = isActive(p), pct = planPct(p);
      var meta;
      if (!active) meta = '+';
      else meta = (p.mode === 'goal' && p.target > 0 ? p.count + '/' + p.target + ' · ' : p.count + '회 · ') + pct + '%' + (p.done ? ' ✓' : '');
      plans += '<button type="button" class="splan' + (active ? '' : ' sp-empty') + '" data-open-plan="' + j + '">' +
        '<span class="sp-name">' + esc(p.title || '빈 실천 계획 — 눌러서 추가') + '</span>' +
        '<span class="sp-meta">' + esc(meta) + '</span>' +
        '<span class="sp-bar"><i style="width:' + pct + '%"></i></span>' +
        '</button>';
    }
    openSheet(
      '<div class="sheet-head"><div class="kicker" id="sheetLabel">세부 목표 ' + (k + 1) + ' / 8</div>' +
        '<button type="button" class="xbtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="sheet-body">' +
        '<div class="title-row">' +
          '<input id="edEmoji" class="emoji-input" type="text" maxlength="4" value="' + esc(b.emoji) + '" aria-label="이모지">' +
          '<input id="edTitle" class="title-input" type="text" maxlength="30" placeholder="세부 목표 (예: 건강)" autocomplete="off" value="' + esc(b.title) + '">' +
        '</div>' +
        '<textarea id="edMemo" class="memo-input" rows="2" maxlength="200" placeholder="메모 — 이 목표를 왜 세웠는지, 어떤 한 해로 만들고 싶은지">' + esc(b.memo) + '</textarea>' +
        '<div class="sub-summary">' +
          '<div class="sum-row"><span>이 구역 달성률</span><b>' + st.pct + '%</b></div>' +
          '<div class="pbar"><i style="width:' + st.pct + '%"></i></div>' +
          '<div class="sum-chips"><span>완료 ' + st.done + '/8</span><span>총 실천 ' + st.count + '회</span><span>작성 ' + st.active + '/8</span></div>' +
        '</div>' +
        '<div class="sub-plans"><div class="sub-plans-head">실천 계획 8개 <span>눌러서 편집 · 가운데 8칸과 자동 연동</span></div>' + plans + '</div>' +
        '<div class="sheet-foot">' +
          '<button type="button" class="ghost mobile-only-btn" data-goto-zone="1">이 구역 크게 보기 →</button>' +
          '<button type="button" class="primary" data-close>완료</button>' +
        '</div>' +
      '</div>',
      'k' + k
    );
    focusTitle();
  }

  /* ---------------- 핵심 목표 모달 ---------------- */
  function openCoreModal() {
    modal = { type: 'core', k: -1, j: -1 };
    var t = totals();
    openSheet(
      '<div class="sheet-head"><div class="kicker core" id="sheetLabel">2027 핵심 목표</div>' +
        '<button type="button" class="xbtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="sheet-body">' +
        '<input id="edTitle" class="title-input" type="text" maxlength="60" placeholder="2027 핵심 목표" autocomplete="off" value="' + esc(state.core.title) + '">' +
        '<textarea id="edMemo" class="memo-input" rows="2" maxlength="200" placeholder="올해의 한 문장 — 어떤 2027을 만들고 싶나요?">' + esc(state.core.memo) + '</textarea>' +
        '<div class="guide"><b>9×9 만다라트 읽는 법</b>' +
          '<ol>' +
            '<li>가운데 칸이 <b>2027 핵심 목표</b>예요.</li>' +
            '<li>가운데 3×3의 주변 8칸이 <b>세부 목표</b>이고, 바깥 8개 블록의 중심 칸과 자동으로 이어져요.</li>' +
            '<li>각 바깥 블록의 나머지 8칸이 <b>실천 계획</b> — 모두 64개예요. 실천할 때마다 <b>+1</b>로 기록해요.</li>' +
          '</ol>' +
          '<div class="guide-now"><span>전체 달성률 <b>' + t.pct + '%</b></span><span>완료 <b>' + t.done + '/64</b></span><span>총 실천 <b>' + t.count + '회</b></span><span>작성한 계획 <b>' + t.active + '/64</b></span></div>' +
        '</div>' +
        '<div class="sheet-foot"><button type="button" class="ghost mobile-only-btn" data-goto-zone="center">중앙 구역 크게 보기 →</button><button type="button" class="primary" data-close>확인</button></div>' +
      '</div>'
    );
    focusTitle();
  }

  /* ---------------- 동기화 & 백업 패널 ---------------- */
  function openSyncPanel() {
    modal = { type: 'sync', k: -1, j: -1 };
    openSheet(
      '<div class="sheet-head"><div class="kicker sync" id="sheetLabel">실시간 동기화 · 백업</div>' +
        '<button type="button" class="xbtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="sheet-body">' +
        '<div class="sync-card">' +
          '<div class="sync-state" id="syncCardState"></div>' +
          '<div class="sync-field"><span>보드 코드</span><code>' + esc(sync.boardId) + '</code></div>' +
          '<div class="url-row"><input id="syncUrl" readonly value="' + esc(boardLink()) + '" aria-label="보드 링크">' +
            '<button type="button" class="primary sm" id="syncCopy">복사</button></div>' +
        '</div>' +
        '<p class="hint">링크를 복사해 다른 기기(폰·PC) 브라우저에서 열면 같은 보드에 실시간으로 이어져요. 기록은 무료 Firebase Realtime Database의 <code>/planners/보드코드</code>에 저장되고, 아이 학습 플래너의 방과는 겹치지 않아요.</p>' +
        '<div class="panel-grid">' +
          '<button type="button" class="ghost" id="btnNewBoard">🆕 새 보드 만들기</button>' +
          '<button type="button" class="ghost" id="btnExport">📥 JSON 백업 내려받기</button>' +
          '<button type="button" class="ghost" id="btnImport">📤 JSON 복원</button>' +
          '<button type="button" class="ghost" id="btnPrint2">🖨️ 인쇄 (A4 가로)</button>' +
          '<button type="button" class="ghost" id="btnExample2">✨ 예시 템플릿 채우기</button>' +
          '<button type="button" class="ghost danger" id="btnEmpty">🧹 빈 보드로 시작</button>' +
        '</div>' +
      '</div>'
    );
    updateSyncPanelState();
    var copyBtn = $('syncCopy');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyAny(boardLink(), '🔗 보드 링크를 복사했어요'); });
    var nb = $('btnNewBoard'); if (nb) nb.addEventListener('click', newBoard);
    var ex = $('btnExport'); if (ex) ex.addEventListener('click', exportJson);
    var im = $('btnImport'); if (im) im.addEventListener('click', function () { var f = $('importFile'); if (f) f.click(); });
    var pr = $('btnPrint2'); if (pr) pr.addEventListener('click', function () { closeSheet(); setTimeout(function () { window.print(); }, 230); });
    var e2 = $('btnExample2'); if (e2) e2.addEventListener('click', fillExample);
    var em = $('btnEmpty'); if (em) em.addEventListener('click', startEmpty);
  }

  function newBoard() {
    if (!window.confirm('새 빈 보드를 만들까요?\n지금 보드는 그대로 남아 있고, 새 보드 주소로 이동해요.')) return;
    var id = makeBoardId();
    location.href = pageBase() + '?b=' + encodeURIComponent(id);
  }

  function exportJson() {
    var payload = { app: 'mandalart-2027', v: 1, year: YEAR, exportedAt: new Date().toISOString(), boardId: sync.boardId, data: state };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var d = new Date();
    var name = 'mandalart-2027-backup-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 900);
    toast('📥 JSON 백업 파일을 내려받았어요');
  }

  function importJson(e) {
    var f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        var data = obj && obj.data ? obj.data : obj;
        if (!data || !Array.isArray(data.blocks)) throw new Error('format');
        if (!window.confirm('백업 파일로 현재 보드를 바꿀까요?')) return;
        state = normalize(data);
        state.updatedAt = Date.now();
        afterEdit();
        closeSheet();
        toast('📤 백업을 불러왔어요');
      } catch (err) {
        toast('⚠️ 이 파일은 만다라트 백업 파일이 아니에요');
      }
    };
    reader.readAsText(f);
  }

  function boardHasContent() {
    var t = totals();
    if (state.core.title.trim() || state.core.memo.trim() || t.active > 0 || t.count > 0 || t.done > 0) return true;
    for (var k = 0; k < 8; k++) {
      if (state.blocks[k].title.trim() || state.blocks[k].memo.trim()) return true;
    }
    return false;
  }
  function fillExample() {
    if (boardHasContent() && !window.confirm('지금 보드의 내용을 2027 예시 템플릿으로 바꿀까요?\n(지금 적은 내용은 사라져요)')) return;
    state = makeTemplate();
    afterEdit();
    if (modal.type === 'sync') closeSheet();
    toast('✨ 2027 예시 템플릿을 채웠어요');
  }
  function startEmpty() {
    if (boardHasContent() && !window.confirm('보드를 완전히 비울까요?\n(지금 적은 내용은 사라져요 — 필요하면 먼저 JSON 백업을 받아 두세요)')) return;
    state = makeBlank();
    afterEdit();
    if (modal.type === 'sync') closeSheet();
    toast('🧹 빈 보드로 시작해요');
  }

  /* ---------------- 모달 안 이벤트 ---------------- */
  function onSheetInput(e) {
    var t = e.target;
    if (!t || !t.id) return;
    if (modal.type === 'plan') {
      var p = currentPlan();
      if (!p) return;
      if (t.id === 'edTitle') { p.title = t.value; afterEdit(); }
      else if (t.id === 'edMemo') { p.memo = t.value; afterEdit(); }
      else if (t.id === 'edCount') {
        p.count = clampInt(t.value === '' ? 0 : t.value, 0, MAX_COUNT);
        var ev = syncAuto(p);
        afterEdit();
        updatePlanModal();
        if (ev === 'done') toast('🎉 목표 횟수를 채워 자동으로 완료됐어요!');
        else if (ev === 'undone') toast('횟수가 목표보다 적어져 자동 완료가 풀렸어요');
      } else if (t.id === 'edTarget') {
        if (t.value === '') return;
        p.target = clampInt(t.value, 1, MAX_COUNT);
        var ev2 = syncAuto(p);
        afterEdit();
        updatePlanModal();
        if (ev2 === 'done') toast('🎉 목표 횟수를 채워 자동으로 완료됐어요!');
      }
    } else if (modal.type === 'sub') {
      var b = state.blocks[modal.k];
      if (t.id === 'edTitle') { b.title = t.value; afterEdit(); }
      else if (t.id === 'edMemo') { b.memo = t.value; afterEdit(); }
      else if (t.id === 'edEmoji') { b.emoji = t.value.slice(0, 4); afterEdit(); }
    } else if (modal.type === 'core') {
      if (t.id === 'edTitle') { state.core.title = t.value; afterEdit(); }
      else if (t.id === 'edMemo') { state.core.memo = t.value; afterEdit(); }
    }
  }

  function onSheetChange(e) {
    var t = e.target;
    if (!t || !t.id || modal.type !== 'plan') return;
    var p = currentPlan();
    if (!p) return;
    if (t.id === 'edTarget') {
      p.target = clampInt(t.value === '' ? 1 : t.value, 1, MAX_COUNT);
      var ev = syncAuto(p);
      afterEdit();
      updatePlanModal();
      if (ev === 'done') toast('🎉 목표 횟수를 채워 자동으로 완료됐어요!');
    } else if (t.id === 'edCount') {
      p.count = clampInt(t.value === '' ? 0 : t.value, 0, MAX_COUNT);
      var ev2 = syncAuto(p);
      afterEdit();
      updatePlanModal();
      if (ev2 === 'done') toast('🎉 목표 횟수를 채워 자동으로 완료됐어요!');
      else if (ev2 === 'undone') toast('횟수가 목표보다 적어져 자동 완료가 풀렸어요');
    }
  }

  function onSheetClick(e) {
    var t = e.target;
    if (!(t instanceof Element)) return;
    var closeBtn = t.closest('[data-close]');
    if (closeBtn) { closeSheet(); return; }
    var gz = t.closest('[data-goto-zone]');
    if (gz) {
      if (modal.type === 'core') ui.tab = 'c';
      else if (modal.type === 'plan' || modal.type === 'sub') ui.tab = modal.k;
      ui.mobileView = 'zone';
      closeSheet();
      renderMobile();
      scrollToBoard();
      return;
    }
    if (modal.type === 'plan') {
      var step = t.closest('[data-step]');
      if (step) {
        var p = currentPlan();
        if (p) setPlanCount(p.count + Number(step.dataset.step));
        return;
      }
      var modeBtn = t.closest('[data-mode]');
      if (modeBtn) { setPlanMode(modeBtn.dataset.mode); return; }
      if (t.closest('#doneToggle')) { togglePlanDone(); return; }
      if (t.closest('#planClear')) { clearPlan(); return; }
    } else if (modal.type === 'sub') {
      var openP = t.closest('[data-open-plan]');
      if (openP) { openPlanModal(modal.k, Number(openP.dataset.openPlan)); return; }
    }
  }

  function onSheetKeydown(e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'edTitle') {
      e.preventDefault();
      e.target.blur();
    }
  }

  /* ---------------- 바깥 이벤트 (위임) ---------------- */
  function onDocClick(e) {
    var t = e.target;
    if (!(t instanceof Element)) return;

    if (t === backdrop) { closeSheet(); return; }

    var quick = t.closest('[data-quick]');
    if (quick) {
      e.preventDefault();
      e.stopPropagation();
      var qc = quick.closest('[data-kind="plan"]');
      if (qc) quickAdd(Number(qc.dataset.block), Number(qc.dataset.plan));
      return;
    }
    var gotoEl = t.closest('[data-goto]');
    if (gotoEl) {
      var g = gotoEl.dataset.goto;
      ui.tab = g === 'c' ? 'c' : Number(g);
      ui.mobileView = 'zone';
      renderMobile();
      scrollToBoard();
      return;
    }
    var gozoneBtn = t.closest('[data-gozone]');
    if (gozoneBtn) {
      ui.tab = Number(gozoneBtn.dataset.gozone);
      ui.mobileView = 'zone';
      renderMobile();
      scrollToBoard();
      return;
    }
    var miniCell = t.closest('.mcell[data-kind]');
    if (miniCell) { openMiniCell(miniCell); return; }
    var editBtn = t.closest('[data-edit]');
    if (editBtn) {
      if (editBtn.dataset.edit === 'core') openCoreModal();
      else openSubModal(Number(editBtn.dataset.block));
      return;
    }
    var cellEl = t.closest('.cell');
    if (cellEl) { openCell(cellEl); return; }
    var bstat = t.closest('[data-bstat]');
    if (bstat) {
      var k = Number(bstat.dataset.bstat);
      if (isMobile()) {
        ui.tab = k;
        ui.mobileView = 'zone';
        renderMobile();
        scrollToBoard();
      } else {
        openSubModal(k);
      }
      return;
    }
  }

  function onDocKeydown(e) {
    if (e.key === 'Escape') {
      if (!backdrop.hidden) closeSheet();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      var t = e.target;
      if (t && t.closest && !t.closest('button') && t.closest('.cell')) {
        e.preventDefault();
        openCell(t.closest('.cell'));
      }
    }
  }

  /* ---------------- 초기화 ---------------- */
  function bindEvents() {
    var on = function (id, ev, fn) { var el = $(id); if (el) el.addEventListener(ev, fn); };
    on('syncBadge', 'click', openSyncPanel);
    on('btnCopyLink', 'click', function () { copyAny(boardLink(), '🔗 보드 링크를 복사했어요'); });
    on('btnExample', 'click', fillExample);
    on('btnBackup', 'click', openSyncPanel);
    on('btnPrint', 'click', function () { window.print(); });
    on('importFile', 'change', importJson);
    on('viewSeg', 'click', function (e) {
      var b = e.target.closest('button[data-view]');
      if (!b) return;
      ui.mobileView = b.dataset.view;
      renderMobile();
    });
    on('zoneTabs', 'click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      ui.tab = b.dataset.tab === 'c' ? 'c' : Number(b.dataset.tab);
      renderMobile();
    });
    sheetBody.addEventListener('click', onSheetClick);
    sheetBody.addEventListener('input', onSheetInput);
    sheetBody.addEventListener('change', onSheetChange);
    sheetBody.addEventListener('keydown', onSheetKeydown);
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKeydown);
    var mq = window.matchMedia('(max-width: 860px)');
    if (mq.addEventListener) mq.addEventListener('change', function () { renderMobile(); });
    else if (mq.addListener) mq.addListener(function () { renderMobile(); });
  }

  function init() {
    sync.boardId = resolveBoardId();
    var local = loadLocal();
    hadLocalState = !!local;
    state = local ? normalize(local) : makeTemplate();
    // 이 기기에 남은 옛 기본 템플릿(수정 없음)도 새 기본 템플릿으로 바꿔요.
    if (local && isLegacyStarter(local)) {
      state = makeTemplate();
      state.updatedAt = Date.now();
      writeLocal();
    }
    ui.tab = 'c';
    ui.mobileView = 'zone';
    renderAll();
    bindEvents();
    startSync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
