import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { IMG } from '../images';
import { canLight, lightLeft, lightsUp, okCount, total, DAYS } from '../logic';
import { C } from '../theme';

const LABELS = ['지금도 그래요', '저는 좋았어요', '최근에 나아졌어요'];
const COLORS = [C.voteNow, C.voteGood, C.voteBetter];
const MARKS = ['!', '✓', '↑'];

// 불편 항목을 펼치면 맨 위에 나오는 "요즘은 어때요?" 칸.
// 버튼 → 바로 아래 게이지(불 켜기까지) → 설명 한 줄. 누르면 게이지가 차오르고 알림이 뜬다
export default function VotePanel({ item, visitor, onVote }) {
  const [bubbles, setBubbles] = useState([]);   // 버튼 위에 뜨는 알림 [{id, text, star, x}]
  const light = canLight(item);
  const lit = lightsUp(item);
  const ok = okCount(item), left = lightLeft(item);
  const ratio = lit ? 1 : ok + left === 0 ? 0 : ok / (ok + left);

  const press = (i, x) => {
    const gains = onVote(i);   // 부모가 숫자·별을 바꾸고, 띄울 알림 글을 돌려준다
    if (!gains || gains.length === 0) return;
    const now = Date.now();
    setBubbles((b) => [...b, ...gains.map((g, k) => ({ id: now + k, order: k, x, ...g }))]);
  };

  return (
    <View style={s.wrap}>
      <Text style={s.title}>요즘은 어때요?</Text>
      <View style={s.row}>
        {LABELS.map((label, i) => (
          <VoteButton key={i} index={i} on={item.chosen === i} onPress={(x) => press(i, x)} />
        ))}
        {bubbles.map((b) => (
          <Bubble key={b.id} {...b} onDone={() => setBubbles((all) => all.filter((o) => o.id !== b.id))} />
        ))}
      </View>
      {light ? <Gauge ratio={ratio} lit={lit} /> : <TriBar votes={item.votes} />}
      <Text style={[s.line, light && lit && { color: C.brandText }]}>
        {light
          ? lit ? `최근 ${DAYS}일 ${total(item)}명 중 ${ok}명이 좋았어요·나아졌어요 → 나아졌대요`
                : `좋았어요·나아졌어요 ${ok}명 · ${left}명 더 있으면 불이 켜져요`
          : `최근 ${visitor} ${total(item)}명 · 지금도 그래요 ${item.votes[0]} · 좋았어요 ${item.votes[1]} · 나아졌어요 ${item.votes[2]}`}
      </Text>
    </View>
  );
}

// 버튼 하나: 누르면 살짝 눌렸다 튀어나온다
function VoteButton({ index, on, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const xRef = useRef(0);
  const c = COLORS[index];
  const pop = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.92, duration: 90, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    onPress(xRef.current);
  };
  return (
    <Animated.View style={{ flex: 1, transform: [{ scale }] }}
      onLayout={(e) => { xRef.current = e.nativeEvent.layout.x + e.nativeEvent.layout.width / 2; }}>
      <Pressable onPress={pop} style={[s.btn, on && { borderColor: c, backgroundColor: c + '18', borderWidth: 1.6 }]}>
        <View style={[s.mark, { backgroundColor: c }]}><Text style={s.markText}>{MARKS[index]}</Text></View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[s.btnText, on && { color: index === 1 ? '#16964B' : c }]}>{LABELS[index]}</Text>
      </Pressable>
    </Animated.View>
  );
}

// 불 켜기 게이지: 새 값까지 스르륵 차오르고, 다 차면 끝의 촛불 정령이 켜진다
function Gauge({ ratio, lit }) {
  const w = useRef(new Animated.Value(ratio)).current;
  const glow = useRef(new Animated.Value(lit ? 1 : 0)).current;
  const first = useRef(true);
  useEffect(() => {
    Animated.timing(w, { toValue: ratio, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    if (!first.current && lit) {   // 막 켜졌으면 커졌다 돌아온다
      glow.setValue(0);
      Animated.sequence([
        Animated.delay(400),
        Animated.spring(glow, { toValue: 1, friction: 3, tension: 80, useNativeDriver: true }),
      ]).start();
    } else if (!lit) glow.setValue(0);
    first.current = false;
  }, [ratio, lit]);
  const scale = glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  return (
    <View style={s.gaugeRow}>
      <View style={s.track}>
        <Animated.View style={[s.fill, { width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
      </View>
      <Animated.View style={[s.flameBox, { transform: [{ scale }] }]}>
        {lit && <View style={s.flameGlow} />}
        <Image source={IMG.spirit_1_candle} style={[s.flame, !lit && { opacity: 0.35, tintColor: '#9AA0A8' }]} resizeMode="contain" />
      </Animated.View>
    </View>
  );
}

// 세 버튼 비율 막대 (불을 켤 수 없는 항목): 경계가 부드럽게 미끄러진다
function TriBar({ votes }) {
  const sum = votes[0] + votes[1] + votes[2] || 1;
  const a = useRef(votes.map((v) => new Animated.Value(v / sum))).current;
  useEffect(() => {
    Animated.parallel(a.map((av, i) => Animated.timing(av, { toValue: votes[i] / sum, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: false }))).start();
  }, [votes[0], votes[1], votes[2]]);
  return (
    <View style={[s.track, { flexDirection: 'row', marginTop: 12 }]}>
      {a.map((av, i) => (
        <Animated.View key={i} style={{ backgroundColor: COLORS[i], height: '100%', flexGrow: av, flexBasis: 0, marginRight: i < 2 ? 2 : 0 }} />
      ))}
    </View>
  );
}

// 버튼 위에 떠올랐다 사라지는 알림: 별을 받으면 흰 알약 + 금색 별, 아니면 작은 검정 알약
function Bubble({ text, star, x, order, onDone }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(order * 220),
      Animated.timing(t, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1000),
      Animated.timing(t, { toValue: 2, duration: 300, useNativeDriver: true }),
    ]).start(onDone);
  }, []);
  const opacity = t.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] });
  const translateY = t.interpolate({ inputRange: [0, 1, 2], outputRange: [8, 0, 0] });
  const [w, setW] = useState(0);
  return (
    <Animated.View onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[s.bubble, star ? s.bubbleStar : s.bubbleDark,
        { left: Math.max(0, x - w / 2), top: -40 - order * 38, opacity, transform: [{ translateY }] }]}>
      {star && <Text style={{ color: '#FFBE32', fontSize: 14, marginRight: 4 }}>★</Text>}
      {star && <Text style={{ color: C.brandText, fontWeight: '700', fontSize: 13, marginRight: 6 }}>별 +1</Text>}
      <Text style={{ color: star ? C.sub : '#fff', fontWeight: '600', fontSize: 12 }}>{text}</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingTop: 14 },
  title: { fontSize: 14, fontWeight: '700', color: C.ink, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 6 },
  btn: { height: 62, borderRadius: 14, borderWidth: 1, borderColor: '#E5E8EB', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  mark: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  markText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  btnText: { fontSize: 12, fontWeight: '700', color: C.ink },
  gaugeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: '#EEEFF1', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6, backgroundColor: C.brand },
  flameBox: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  flameGlow: { position: 'absolute', width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,180,80,0.35)' },
  flame: { width: 38, height: 38 },
  line: { fontSize: 12, color: C.sub, marginTop: 6 },
  bubble: { position: 'absolute', flexDirection: 'row', alignItems: 'center', height: 32, borderRadius: 16, paddingHorizontal: 12,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  bubbleStar: { backgroundColor: '#fff' },
  bubbleDark: { backgroundColor: 'rgba(25,31,40,0.9)' },
});
