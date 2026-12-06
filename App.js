import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import raw from './src/data.json';
import { allItems, canLight, isLit, lightsUp, spiritLevel, SPIRIT_NAMES } from './src/logic';
import { C, SKY } from './src/theme';
import { FloatingSpirit } from './src/parts/common';
import HomeScreen from './src/screens/HomeScreen';
import DetailScreen from './src/screens/DetailScreen';
import SpiritScreen from './src/screens/SpiritScreen';
import AlleyScreen from './src/screens/AlleyScreen';
import RecordScreen from './src/screens/RecordScreen';

const today = () => new Date().toISOString().slice(0, 10);
// "달빛이", "은하가": 받침이 있으면 이, 없으면 가
const withSubject = (w) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이' : '가');

export default function App() {
  const [data, setData] = useState(raw);
  const [spirit, setSpirit] = useState(raw.spirit);
  const [stack, setStack] = useState([{ screen: 'home', params: {} }]);   // 지나온 화면 (뒤로 가면 하나씩 꺼낸다)
  const [levelUp, setLevelUp] = useState(0);
  const [mode, setMode] = useState('방문');   // 홈에서 고른 쪽: '방문'(가서 먹기) / '배달'
  const route = stack[stack.length - 1];
  const go = (screen, params = {}) => setStack((st) => [...st, { screen, params }]);
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));

  // "요즘은 어때요?" 버튼: 숫자를 바꾸고, 별을 계산하고, 버튼 위에 띄울 알림을 돌려준다
  const vote = (shopName, kind, itemName, choice) => {
    const shop = data.restaurants.find((r) => r.name === shopName);
    const item = shop.tabs[kind].items.find((w) => w.name === itemName);
    if (item.chosen === choice) return [];
    const first = item.chosen < 0;
    const almost = canLight(item) && !isLit(shop, kind);
    const wasLit = lightsUp(item);
    const votes = [...item.votes];
    if (item.chosen >= 0) votes[item.chosen]--;
    votes[choice]++;
    const newItem = { ...item, votes, chosen: choice, date: today() };
    const next = {
      ...data,
      restaurants: data.restaurants.map((r) => r.name !== shopName ? r : {
        ...r, tabs: { ...r.tabs, [kind]: { ...r.tabs[kind], items: r.tabs[kind].items.map((w) => (w.name === itemName ? newItem : w)) } },
      }),
    };
    setData(next);
    if (!first) return [];   // 답만 바꾼 것은 별도 알림도 없다

    const sp = { ...spirit, todayShops: [...spirit.todayShops], checks: spirit.checks + 1 };
    if (sp.today !== today()) { sp.today = today(); sp.todayShops = []; sp.almostChecked = false; }
    const gains = [];
    if (!sp.todayShops.includes(shopName)) {
      sp.todayShops.push(shopName);
      if (sp.todayShops.length === 3) { sp.stars++; gains.push({ star: true, text: '가게 3곳에 답하기 완료' }); }
    }
    if (almost && !sp.almostChecked) { sp.almostChecked = true; sp.stars++; gains.push({ star: true, text: '곧 켜질 가게에 답하기 완료' }); }
    if (!wasLit && lightsUp(newItem) && choice >= 1) { sp.lights++; sp.stars++; gains.push({ star: true, text: '내 답으로 불이 켜졌어요' }); }
    if (gains.length === 0)
      gains.push({ star: false, text: sp.todayShops.length >= 3 ? '답했어요' : `답했어요 · 가게 ${sp.todayShops.length}/3곳` });
    const before = spiritLevel(spirit), after = spiritLevel(sp);
    setSpirit(sp);
    if (after > before) setTimeout(() => setLevelUp(after), 900 + gains.length * 220);
    return gains;
  };

  const counts = {
    checked: data.restaurants.reduce((n, r) => n + allItems(r).filter((w) => w.chosen >= 0).length, 0),
    lit: data.restaurants.reduce((n, r) => n + allItems(r).filter((w) => lightsUp(w) && w.chosen >= 1).length, 0),
  };
  const topColor = route.screen === 'home' ? C.headBg : route.screen === 'spirit' ? C.bg : '#fff';

  let screen;
  const p = route.params;
  if (route.screen === 'home') screen = <HomeScreen data={data} spirit={spirit} go={go} mode={mode} setMode={setMode} />;
  else if (route.screen === 'detail') screen = <DetailScreen key={p.name} r={data.restaurants.find((r) => r.name === p.name)} kind={mode} back={back} vote={vote} />;
  else if (route.screen === 'spirit') screen = <SpiritScreen spirit={spirit} counts={counts} back={back} go={go} />;
  else if (route.screen === 'alley') screen = <AlleyScreen data={data} kind={mode} back={back} go={go} />;
  else if (route.screen === 'record') screen = <RecordScreen data={data} kind={p.kind} back={back} go={go} />;

  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: topColor }}>
        <StatusBar style="dark" />
        <View style={{ flex: 1, backgroundColor: '#fff' }}>{screen}</View>
      </SafeAreaView>
      <Modal visible={levelUp > 0} transparent animationType="fade" onRequestClose={() => setLevelUp(0)}>
        <View style={s.dim}>
          {levelUp > 0 && (
            <LinearGradient colors={SKY[levelUp - 1]} style={s.card}>
              <View style={s.pill}><Text style={s.pillText}>새 단계 해금 · Lv.{levelUp}</Text></View>
              <FloatingSpirit level={levelUp} size={210} />
              <Text style={s.title}>{withSubject(SPIRIT_NAMES[levelUp - 1])} 되었어요!</Text>
              <Pressable onPress={() => setLevelUp(0)} style={s.ok}><Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>확인</Text></Pressable>
            </LinearGradient>
          )}
        </View>
      </Modal>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  dim: { flex: 1, backgroundColor: 'rgba(10,12,24,0.85)', alignItems: 'center', justifyContent: 'center' },
  card: { width: 320, borderRadius: 28, alignItems: 'center', paddingVertical: 24 },
  pill: { backgroundColor: '#FFD27A', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 6 },
  pillText: { fontSize: 13, fontWeight: '800', color: C.ink },
  title: { fontSize: 24, fontWeight: '800', color: '#fff', marginTop: 10 },
  ok: { marginTop: 20, width: 150, height: 46, borderRadius: 23, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
