// 자바 앱(Style.java)과 같은 색
export const C = {
  bg: '#FFF8F1', ink: '#191F28', sub: '#6B7684', line: '#EEF0F2',
  brand: '#F56E00', brandLight: '#FFA03C', brandSoft: '#FFF1E4', brandText: '#A8480C',
  good: '#3B82F6', goodText: '#2563EB', goodSoft: '#EAF2FF',
  headBg: '#FFE9D2', headDeep: '#FFBE80', night: '#1E2442',
  more: '#F02832', moreSoft: '#FFEAEB', same: '#EC8200', sameSoft: '#FFF3D6',
  voteNow: '#E84A26', voteGood: '#22BE62', voteBetter: '#3B82F6',
};
export const LEVEL = {
  MORE: { color: C.more, soft: C.moreSoft },
  SAME: { color: C.same, soft: C.sameSoft },
  LESS: { color: C.goodText, soft: C.goodSoft },
};
// 정령 단계별 하늘 (위, 아래)
export const SKY = [
  ['#3A180C', '#A04416'], ['#42220C', '#A85812'], ['#0C1436', '#283880'],
  ['#1A1648', '#5042A4'], ['#54A0F6', '#1A58C4'], ['#160A32', '#602CA8'],
];
