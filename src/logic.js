// 자바 앱과 같은 규칙: 불 켜짐(나아졌대요), 가게 티어, 정령 별
export const LIGHT_MIN = 10, LIGHT_RATE = 70, DAYS = 30;
export const SPIRIT_NAMES = ['촛불', '등불', '별빛', '달빛', '햇빛', '은하'];
export const TIER_NAMES = ['실버', '골드', '에메랄드', '다이아', '챌린저'];

export const total = (w) => w.votes[0] + w.votes[1] + w.votes[2];
export const okCount = (w) => w.votes[1] + w.votes[2];
export const canLight = (w) => w.level === 'MORE';
export const lightsUp = (w) => canLight(w) && total(w) >= LIGHT_MIN && okCount(w) * 100 >= LIGHT_RATE * total(w);
export function lightLeft(w) {
  const t = total(w), ok = okCount(w);
  const byCount = LIGHT_MIN - t;
  const byRate = Math.ceil((LIGHT_RATE * t - 100 * ok) / (100 - LIGHT_RATE));
  return Math.max(0, byCount, byRate);
}
export const allItems = (r) => [...r.tabs['방문'].items, ...r.tabs['배달'].items];
// kind: '방문'(가서 먹기) 또는 '배달'. 홈에서 고른 쪽 항목만 본다
const itemsOf = (r, kind) => (kind ? r.tabs[kind].items : allItems(r));
export const lightItem = (r, kind) => itemsOf(r, kind).find(lightsUp) || null;
export const isLit = (r, kind) => !!lightItem(r, kind);
export const isLitByMe = (r, kind) => itemsOf(r, kind).some((w) => lightsUp(w) && w.chosen >= 1);
export function closestItem(r, kind) {
  let best = null;
  for (const w of itemsOf(r, kind)) if (canLight(w) && (!best || lightLeft(w) < lightLeft(best))) best = w;
  return best;
}
export const moreItems = (tab) => tab.items.filter((w) => w.level === 'MORE' && !w.improved);

// 가게 티어: 방문·배달 따로 매긴다. 나아졌대요 달마다 별 하나, 별 3개면 다음 티어. 못 넘은 달은 별 하나 빼기(실버 아래로는 안 떨어짐)
export function tierOf(r, kind = '방문') {
  const months = new Set(r.tierMonths[kind]);
  if (months.size === 0) return { level: 0, stars: 0, name: '', streak: 0 };
  const sorted = [...months].sort();
  let [y, m] = sorted[0].split('-').map(Number);
  const [ly, lm] = r.lastJudged.split('-').map(Number);
  let stars = 0;
  while (y < ly || (y === ly && m <= lm)) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    stars = months.has(key) ? stars + 1 : Math.max(1, stars - 1);
    m++; if (m > 12) { m = 1; y++; }
  }
  stars = Math.min(stars, 15);
  const level = Math.floor((stars - 1) / 3) + 1;
  let streak = 0, sy = ly, sm = lm;
  while (months.has(`${sy}-${String(sm).padStart(2, '0')}`)) { streak++; sm--; if (sm < 1) { sm = 12; sy--; } }
  return { level, stars: ((stars - 1) % 3) + 1, name: TIER_NAMES[level - 1], streak };
}
// 최근 6달 (마지막 판정 달 기준)
export function lastSixMonths(r, kind = '방문') {
  let [y, m] = r.lastJudged.split('-').map(Number);
  const out = [];
  for (let i = 0; i < 6; i++) { out.unshift({ key: `${y}-${String(m).padStart(2, '0')}`, month: m }); m--; if (m < 1) { m = 12; y--; } }
  const set = new Set(r.tierMonths[kind]);
  return out.map((o) => ({ ...o, lit: set.has(o.key) }));
}

// 정령: 별 3개마다 레벨업
export const spiritLevel = (s) => Math.min(6, Math.floor(s.stars / 3) + 1);
export const starsInLevel = (s) => (spiritLevel(s) === 6 ? 3 : s.stars % 3);
