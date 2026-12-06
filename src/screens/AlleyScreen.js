import React, { useState } from 'react';
import { Image, LayoutAnimation, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IMG } from '../images';
import { closestItem, isLit, isLitByMe, lightItem, lightLeft, okCount, tierOf, total, DAYS, LIGHT_MIN } from '../logic';
import { C } from '../theme';
import { Chevron, Press, TierBadge, TopBar } from '../parts/common';

// 불 켜진 가게: (접힌) 불은 이렇게 켜져요 → 큰 숫자 → 곧 켜질 가게 → 내 답으로 켜진 가게 → 가게 목록
export default function AlleyScreen({ data, kind, back, go }) {
  const [how, setHow] = useState(false);
  const shops = [...data.restaurants].sort((a, b) => a.distance - b.distance);
  // 홈에서 고른 쪽(가서 먹기/배달) 항목만으로 센다
  const lit = shops.filter((r) => isLit(r, kind)), dark = shops.filter((r) => !isLit(r, kind));
  const near = (r) => closestItem(r, kind);
  const almost = dark.filter(near).sort((a, b) => lightLeft(near(a)) - lightLeft(near(b))).slice(0, 3);
  const mine = shops.filter((r) => isLitByMe(r, kind)).length;
  const ex = lit[0] && lightItem(lit[0], kind);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <TopBar title={kind === '방문' ? '불 켜진 가게 · 가서 먹기' : '불 켜진 가게 · 배달'} onBack={back} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Pressable onPress={() => { LayoutAnimation.easeInEaseOut(); setHow(!how); }} style={s.howHead}>
          <Text style={s.h2}>불은 이렇게 켜져요</Text>
          <Chevron dir={how ? 'up' : 'down'} color="#969CA4" />
        </Pressable>
        {how && (
          <View>
            <View style={s.steps}>
              {kind === '방문' ? <Step img="store" title="가서 먹어 봐요" sub={'불편하다던 가게에\n직접 가 봐요'} />
                : <Step img="store" title="시켜 먹어 봐요" sub={'불편하다던 가게에\n배달시켜 봐요'} />}
              <Text style={s.stepArrow}>›</Text>
              <Step img="receipt" title="답해요" sub={"'요즘은 어때요?'\n버튼 하나"} />
              <Text style={s.stepArrow}>›</Text>
              <Step img="spirit_1_candle" title="불 켜짐" sub={`최근 ${DAYS}일 ${LIGHT_MIN}명 중\n7명이 괜찮대요`} warm />
            </View>
            {ex && (
              <View style={s.example}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: C.brandText }}>예시</Text>
                <Text style={{ flex: 1, fontSize: 12, color: C.ink }}>{lit[0].name} '{ex.name}' → 최근 {DAYS}일 손님 {total(ex)}명 중 {okCount(ex)}명이 괜찮대요</Text>
              </View>
            )}
          </View>
        )}

        <Text style={[s.sub, { marginTop: 18 }]}>한성대학교 정문 반경 1km</Text>
        <Text style={s.big}><Text style={{ color: C.brand }}>{lit.length}</Text> / {shops.length}<Text style={s.unit}>  곳 불 켜짐</Text></Text>
        <View style={s.track}><View style={[s.fill, { width: `${(lit.length / shops.length) * 100}%` }]} /></View>

        {almost.length > 0 && (
          <View style={{ marginTop: 24 }}>
            <Text style={s.h2}>곧 켜질 가게</Text>
            <Text style={[s.sub, { marginBottom: 10 }]}>내가 답하면 한 칸씩 차요</Text>
            {almost.map((r) => {
              const w = near(r), ok = okCount(w), left = lightLeft(w);
              return (
                <Press key={r.name} onPress={() => go('detail', { name: r.name })} style={s.almost}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{r.name}  <Text style={{ fontSize: 12, fontWeight: '400', color: C.sub }}>{w.name}</Text></Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <View style={[s.track, { flex: 1, marginTop: 0 }]}><View style={[s.fill, { width: `${(ok / (ok + left)) * 100}%` }]} /></View>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: C.brandText }}>{left}명만 더!</Text>
                    </View>
                    <Text style={{ fontSize: 11, color: C.sub, marginTop: 4 }}>최근 {DAYS}일 · 괜찮다는 손님 {ok}명 / {total(w)}명 답함</Text>
                  </View>
                  <Chevron />
                </Press>
              );
            })}
          </View>
        )}

        <View style={s.mine}>
          <Image source={IMG.spirit_1_candle} style={{ width: 28, height: 28 }} />
          <Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>내 답으로 켜진 가게 <Text style={{ color: C.brandText }}>{mine}곳</Text></Text>
        </View>

        {[['불 켜진 가게', lit, C.brand], ['아직 어두운 가게', dark, C.sub]].map(([title, group, color]) => (
          <View key={title} style={{ marginTop: 22 }}>
            <Text style={s.h2}>{title} <Text style={{ color }}>{group.length}</Text></Text>
            {group.map((r, i) => {
              const w = lightItem(r, kind) || near(r);
              const tier = tierOf(r, kind);
              const on = isLit(r, kind);
              return (
                <Press key={r.name} onPress={() => go('detail', { name: r.name })} style={[s.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
                  <Image source={IMG.spirit_1_candle} style={[{ width: 34, height: 34 }, !on && { opacity: 0.3, tintColor: '#9AA0A8' }]} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <TierBadge level={tier.level} height={18} style={{ marginRight: 6 }} />
                      <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{r.name}</Text>
                    </View>
                    <Text style={{ fontSize: 12, color: on ? '#4E565F' : C.sub, marginTop: 2 }}>
                      {on ? `${w.name} · 최근 ${DAYS}일 ${total(w)}명 중 ${okCount(w)}명이 괜찮대요`
                        : w ? `${w.name} · 괜찮다는 손님 ${lightLeft(w)}명 더 있으면 켜져요` : '주변보다 많은 불편이 없어요'}
                    </Text>
                  </View>
                  <Chevron color="#AAAFB6" />
                </Press>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const Step = ({ img, title, sub, warm }) => (
  <View style={{ alignItems: 'center', flex: 1 }}>
    <View style={[s.stepIcon, warm && { backgroundColor: C.night }]}><Image source={IMG[img]} style={{ width: 34, height: 34 }} /></View>
    <Text style={{ fontSize: 13, fontWeight: '700', color: warm ? C.brandText : C.ink, marginTop: 8 }}>{title}</Text>
    <Text style={{ fontSize: 11, color: C.sub, textAlign: 'center', marginTop: 3, lineHeight: 15 }}>{sub}</Text>
  </View>
);

const s = StyleSheet.create({
  howHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  h2: { fontSize: 18, fontWeight: '800', color: C.ink },
  sub: { fontSize: 13, color: C.sub },
  steps: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 10 },
  stepIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' },
  stepArrow: { fontSize: 20, color: '#C8CCD2', marginTop: 14 },
  example: { flexDirection: 'row', gap: 8, backgroundColor: C.brandSoft, borderRadius: 12, padding: 10, marginTop: 12 },
  big: { fontSize: 30, fontWeight: '800', color: C.ink, marginTop: 2 },
  unit: { fontSize: 14, color: C.sub, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#EEEFF1', overflow: 'hidden', marginTop: 8 },
  fill: { height: '100%', borderRadius: 4, backgroundColor: C.brand },
  almost: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.brandSoft, borderRadius: 14, padding: 12, marginBottom: 8 },
  mine: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F4F5F7', borderRadius: 14, padding: 12, marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
});
