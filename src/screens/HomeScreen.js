import React, { useMemo, useRef, useState } from 'react';
import { Animated, Image, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IMG, SPIRIT_FILES } from '../images';
import { isLit, lightItem, moreItems, spiritLevel, starsInLevel, tierOf } from '../logic';
import { C } from '../theme';
import { Chevron, Press, TierBadge } from '../parts/common';

// 정렬 기준: 누르면 아래로 목록이 열리고 하나를 고른다
const SORTS = [
  { name: '가까운 순', desc: '거리가 가까운 식당부터' },
  { name: '등급 높은 순', desc: '나아졌대요 등급이 높은 식당부터' },
  { name: '불편 적은 순', desc: '불편 리뷰 비율이 낮은 식당부터' },
  { name: '리뷰 많은 순', desc: '분석한 리뷰가 많은 식당부터' },
];

// 홈: 위는 나와 게임(주소·불 켜진 가게·내 정령), 아래 흰 판은 식당 목록만
export default function HomeScreen({ data, spirit, go, mode, setMode }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(0);
  const [menu, setMenu] = useState(null);   // 정렬 목록이 열린 자리 (닫혀 있으면 null)
  const sortBtn = useRef(null);
  const openMenu = () => sortBtn.current.measureInWindow((x, y, w, h) => setMenu({ right: x + w, top: y + h + 6 }));
  const shops = data.restaurants;
  const litCount = shops.filter((r) => isLit(r, mode)).length;
  const lv = spiritLevel(spirit);

  // 스크롤은 아이폰 기본 그대로(놓아도 미끄러지게) 두고, 맨 위에서 당길 때만
  // 내용을 거꾸로 밀어 올려 눈에 보이는 당김이 최대 약 60에서 멈추게 한다 (화면 스레드에서 계산해 끊기지 않음)
  const y = useRef(new Animated.Value(0)).current;
  const lift = y.interpolate({ inputRange: [-250, -120, -40, 0], outputRange: [-190, -72, -16, 0], extrapolateLeft: 'extend', extrapolateRight: 'clamp' });

  const list = useMemo(() => {
    let l = shops.filter((r) => r.name.includes(query.trim()));
    const v = (r) => r.tabs[mode];
    if (sort === 0) l = [...l].sort((a, b) => a.distance - b.distance);
    if (sort === 1) l = [...l].sort((a, b) => {
      const ta = tierOf(a, mode), tb = tierOf(b, mode);
      return tb.level - ta.level || tb.stars - ta.stars || a.distance - b.distance;
    });
    if (sort === 2) l = [...l].sort((a, b) => v(a).rate - v(b).rate);
    if (sort === 3) l = [...l].sort((a, b) => v(b).analyzed - v(a).analyzed);
    return l;
  }, [shops, query, sort, mode]);

  return (
    <>
    <Animated.ScrollView style={{ flex: 1, backgroundColor: C.headBg }} contentContainerStyle={{ paddingBottom: 40, backgroundColor: '#fff' }}
      scrollEventThrottle={16} onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: true })}>
    {/* 바탕이 살구색이라 당겨서 생기는 위쪽 빈틈도 머리와 같은 색 */}
    <Animated.View style={{ transform: [{ translateY: lift }] }}>
      <LinearGradient colors={[C.headBg, C.headBg, C.headDeep]} locations={[0, 0.7, 1]} style={s.head}>
        <View style={s.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.small}>반경 1km 안의 식당</Text>
            <View style={s.placeRow}>
              <Text style={s.place}>한성대학교 정문</Text>
              <Chevron dir="down" />
            </View>
            <Press onPress={() => go('alley')} style={s.chip}>
              <View style={s.chipLamp}><View style={s.chipLampDot} /></View>
              <Text style={s.chipText}>불 켜진 가게 </Text>
              <Text style={[s.chipText, { color: C.brandText }]}>{litCount}/{shops.length}곳</Text>
              <Chevron size={16} />
            </Press>
          </View>
          {/* 내 정령: 누르면 내 정령 화면 */}
          <Press onPress={() => go('spirit')} style={s.avatarWrap}>
            <View style={s.avatarRing}>
              <View style={s.avatar}>
                <Image source={IMG[SPIRIT_FILES[lv - 1]]} style={{ width: 62, height: 62 }} resizeMode="contain" />
              </View>
            </View>
            <View style={s.lvBadge}><Text style={s.lvText}>Lv.{lv}</Text></View>
          </Press>
        </View>
        <Text style={s.greet}>가기 전에, 불편한 점부터 확인하세요</Text>
        <View style={s.search}>
          <Text style={{ fontSize: 16, color: C.sub, marginRight: 8 }}>⌕</Text>
          <TextInput value={query} onChangeText={setQuery} placeholder="식당 이름으로 검색" placeholderTextColor="#969CA4" style={s.searchInput} />
        </View>
      </LinearGradient>

      <View style={s.sheet}>
        {/* 가서 먹을지, 배달시킬지 먼저 고른다. 아래 목록·등급·불은 모두 고른 쪽 기준 */}
        <View style={s.mode}>
          {[['방문', '가서 먹기'], ['배달', '배달']].map(([k, label]) => (
            <Pressable key={k} onPress={() => setMode(k)} style={[s.modeBtn, mode === k && s.modeOn]}>
              <Text style={[s.modeText, mode === k && { color: C.ink }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={s.listHead}>
          <Text style={s.listTitle}>주변 식당 {list.length}곳</Text>
          <Pressable ref={sortBtn} onPress={openMenu} hitSlop={10}
            style={({ pressed }) => [s.sortBtn, (pressed || menu) && { backgroundColor: '#F2F3F5' }]}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>{SORTS[sort].name}</Text>
            <Chevron dir={menu ? 'up' : 'down'} size={15} />
          </Pressable>
        </View>
        {list.length === 0 && <Text style={{ color: C.sub, paddingVertical: 20 }}>검색 결과가 없어요</Text>}
        {list.map((r, i) => <ShopCard key={r.name} r={r} kind={mode} first={i === 0} onPress={() => go('detail', { name: r.name })} />)}
        <Text style={s.foot}>리뷰 50개 미만 식당 {data.hidden}곳은 숨겼어요. 식당·수치·리뷰는 가상 데이터예요.{'\n'}아이콘: Thiings (thiings.co)</Text>
      </View>
    </Animated.View>
    {/* 맨 아래에서 튕길 때 보이는 곳은 흰색 */}
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: -1000, height: 1000, backgroundColor: '#fff' }} />
    </Animated.ScrollView>
    <Modal visible={!!menu} transparent animationType="fade" onRequestClose={() => setMenu(null)}>
      <Pressable style={{ flex: 1 }} onPress={() => setMenu(null)}>
        {menu && (
          <View style={[s.menu, { top: menu.top, left: menu.right - 236 }]}>
            {SORTS.map((o, i) => (
              <Pressable key={o.name} onPress={() => { setSort(i); setMenu(null); }}
                style={({ pressed }) => [s.menuRow, i > 0 && s.menuLine, pressed && { backgroundColor: '#F7F8FA' }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.menuName, i === sort && { color: C.brandText }]}>{o.name}</Text>
                  <Text style={s.menuDesc}>{o.desc}</Text>
                </View>
                {i === sort && <Text style={{ fontSize: 16, fontWeight: '800', color: C.brandText }}>✓</Text>}
              </Pressable>
            ))}
          </View>
        )}
      </Pressable>
    </Modal>
    </>
  );
}

// 가게 한 줄: 사진 | 티어 배지 + 이름 / 업종·거리·리뷰 / 불편 리뷰 비율 / 불만 알약 하나
function ShopCard({ r, kind, first, onPress }) {
  const vt = r.tabs[kind];
  const tier = tierOf(r, kind);
  const light = lightItem(r, kind);
  const left = moreItems(vt).filter((w) => w !== light);
  const top = left.reduce((a, b) => (!a || b.diff > a.diff ? b : a), null);
  // 가게 사진이 없으면 업종 사진 (자바 앱과 같은 규칙)
  const fallback = r.category === '한식' ? 'food_korean' : r.category === '양식' ? 'food_western' : 'food_snack';
  const photo = IMG[(r.photo || '').replace(/\.(jpg|png)$/, '')] || IMG[fallback];
  const ch = vt.items.map((w) => w.challenge).find((c) => c);
  return (
    <Press onPress={onPress} style={[s.card, !first && s.cardLine]} pressedStyle={{ backgroundColor: '#F7F8FA' }}>
      <Image source={photo} style={s.photo} />
      <View style={{ flex: 1 }}>
        <View style={s.nameRow}>
          <TierBadge level={tier.level} height={20} style={{ marginRight: 6 }} />
          <Text style={s.name}>{r.name}</Text>
          {tier.level === 0 && ch && (
            <View style={[s.pill, { backgroundColor: ch.success ? C.goodSoft : C.brandSoft, marginLeft: 6 }]}>
              <Text style={[s.pillText, { color: ch.success ? C.goodText : C.brandText }]}>{ch.tag}</Text>
            </View>
          )}
        </View>
        <Text style={s.meta}>{r.category} · {r.distance}m · {kind === '방문' ? '방문' : '배달'} 리뷰 {vt.analyzed}건</Text>
        <Text style={s.meta}>불편 리뷰 비율 <Text style={{ fontWeight: '700', color: C.ink }}>{vt.rate}%</Text></Text>
        {top ? (
          <View style={[s.pill, { backgroundColor: C.moreSoft, marginTop: 6 }]}>
            <Text style={[s.pillText, { color: C.more }]}>{top.complaint}{left.length > 1 ? ` 외 ${left.length - 1}개` : ''} 리뷰 많음</Text>
          </View>
        ) : !light ? (
          <View style={[s.pill, { backgroundColor: C.goodSoft, marginTop: 6 }]}>
            <Text style={[s.pillText, { color: C.goodText }]}>주변보다 많은 불편한 점 없음</Text>
          </View>
        ) : null}
      </View>
    </Press>
  );
}

const s = StyleSheet.create({
  head: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 46 },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  small: { fontSize: 11, color: C.sub },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  place: { fontSize: 18, fontWeight: '700', color: C.ink },
  chip: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 16, paddingVertical: 5, paddingLeft: 6, paddingRight: 10, marginTop: 8 },
  chipLamp: { width: 20, height: 20, borderRadius: 7, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center', marginRight: 7 },
  chipLampDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFE2A0' },
  chipText: { fontSize: 12, fontWeight: '700', color: C.ink },
  avatarWrap: { alignItems: 'center' },
  avatarRing: { width: 70, height: 70, borderRadius: 35, borderWidth: 4, borderColor: '#FFC85C', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#22264A', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  lvBadge: { marginTop: -10, backgroundColor: '#FFD27A', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 2, borderColor: '#fff' },
  lvText: { fontSize: 11, fontWeight: '800', color: '#22264A' },
  greet: { fontSize: 19, fontWeight: '800', color: C.ink, marginTop: 18 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, borderWidth: 1.4, borderColor: C.ink, paddingHorizontal: 16, height: 48, marginTop: 14 },
  searchInput: { flex: 1, fontSize: 15, color: C.ink },
  sheet: { marginTop: -24, backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 22 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  listTitle: { fontSize: 18, fontWeight: '800', color: C.ink },
  card: { flexDirection: 'row', gap: 12, paddingVertical: 14 },
  cardLine: { borderTopWidth: 1, borderTopColor: C.line },
  photo: { width: 88, height: 88, borderRadius: 12, backgroundColor: '#F2F2F2' },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  name: { fontSize: 17, fontWeight: '700', color: C.ink },
  meta: { fontSize: 13, color: C.sub, marginTop: 1 },
  pill: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  pillText: { fontSize: 12, fontWeight: '700' },
  mode: { flexDirection: 'row', backgroundColor: '#F2F3F5', borderRadius: 12, padding: 4, marginBottom: 16 },
  modeBtn: { flex: 1, height: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  modeOn: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  modeText: { fontSize: 15, fontWeight: '700', color: C.sub },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, marginRight: -8 },
  menu: { position: 'absolute', width: 236, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 4, shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, minHeight: 56 },
  menuLine: { borderTopWidth: 1, borderTopColor: C.line },
  menuName: { fontSize: 15, fontWeight: '700', color: C.ink },
  menuDesc: { fontSize: 12, color: C.sub, marginTop: 2 },
  foot: { fontSize: 11, color: C.sub, marginTop: 16, lineHeight: 16 },
});
