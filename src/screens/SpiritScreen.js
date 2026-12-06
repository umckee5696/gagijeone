import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IMG, SPIRIT_FILES } from '../images';
import { SPIRIT_NAMES, spiritLevel, starsInLevel } from '../logic';
import { C, SKY } from '../theme';
import { FloatingSpirit, Press, Stars, TopBar } from '../parts/common';

// 내 정령: 큰 카드(정령·별 3개) → 별 모으는 법 → 내 기록 → 성장 로드맵
export default function SpiritScreen({ spirit, counts, back, go }) {
  const lv = spiritLevel(spirit);
  const got = starsInLevel(spirit);
  const [view, setView] = useState(0);   // 로드맵에서 누른 단계 (0이면 창 없음)
  const shopProgress = Math.min(3, spirit.todayShops.length);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar title="내 정령" onBack={back} bg={C.bg} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}>
        <LinearGradient colors={SKY[lv - 1]} style={s.hero}>
          <View style={s.lvTop}><Text style={s.lvTopText}>Lv.{lv}</Text></View>
          <View style={s.ring}><FloatingSpirit level={lv} size={190} /></View>
          <Text style={s.heroName}>{SPIRIT_NAMES[lv - 1]}</Text>
          <Stars filled={got} size={28} empty="rgba(255,255,255,0.3)" />
          <Text style={s.heroLeft}>
            {lv === 6 ? '최고 단계에 도달했어요' : <>{SPIRIT_NAMES[lv]}까지 별 <Text style={{ fontWeight: '800', color: '#fff' }}>{3 - got}개</Text> 남았어요</>}
          </Text>
        </LinearGradient>

        <View style={s.card}>
          <View style={s.cardHead}><Text style={s.cardTitle}>별 모으는 법</Text><Text style={s.cardRight}>별 3개면 다음 단계</Text></View>
          <Task title="오늘 가게 3곳에 답하기" now={shopProgress} goal={3} />
          <Task title="오늘 곧 켜질 가게에 답하기" now={spirit.almostChecked ? 1 : 0} goal={1} />
          <Task title="내 답으로 가게 불 켜기" sub="곧 켜질 가게에 '좋았어요'나 '나아졌어요'로 답해 보세요" />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Record icon="receipt" n={counts.checked} unit="개" label="답한 항목" onPress={() => go('record', { kind: 0 })} />
          <Record icon="bulb" n={counts.lit} unit="곳" label="내가 켠 불" onPress={() => go('record', { kind: 1 })} />
        </View>

        <View style={s.card}>
          <View style={s.cardHead}><Text style={s.cardTitle}>성장 로드맵</Text><Text style={s.cardRight}>Lv.{lv} / 6</Text></View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {SPIRIT_NAMES.map((name, i) => {
              const met = i + 1 <= lv, now = i + 1 === lv;
              return (
                <Pressable key={name} disabled={!met} onPress={() => setView(i + 1)}
                  style={({ pressed }) => [{ alignItems: 'center', width: 48 }, pressed && { transform: [{ scale: 1.1 }] }]}>
                  <View style={[s.stage, now && s.stageNow, !met && { backgroundColor: '#F0F1F3' }]}>
                    {met ? <Image source={IMG[SPIRIT_FILES[i]]} style={{ width: 40, height: 40 }} /> : <Lock />}
                  </View>
                  <Text style={[s.stageName, now && { fontWeight: '800', color: C.ink }, !met && { color: C.sub }]}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <StageViewer lv={view} max={lv} onChange={setView} onClose={() => setView(0)} />
    </View>
  );
}

function Task({ title, now, goal, sub }) {
  const done = goal && now >= goal;
  return (
    <View style={[s.task, done && { backgroundColor: '#F6F7F9' }]}>
      <View style={[s.taskMark, done && { backgroundColor: C.good, borderColor: C.good }]}>
        <Text style={{ color: done ? '#fff' : C.brand, fontSize: done ? 18 : 15, fontWeight: '800' }}>{done ? '✓' : '★'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.taskTitle, done && { color: C.sub }]}>{title}</Text>
        {sub ? <Text style={s.taskSub}>{sub}</Text> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <View style={s.taskTrack}><View style={[s.taskFill, { width: `${(Math.min(now, goal) / goal) * 100}%` }, done && { backgroundColor: C.good }]} /></View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: done ? C.goodText : C.sub }}>{done ? '완료' : `${now}/${goal}`}</Text>
          </View>
        )}
      </View>
      <View style={[s.pill, done && { backgroundColor: '#ECEEF1' }]}><Text style={[s.pillText, done && { color: C.sub }]}>{done ? '받음' : '별 +1'}</Text></View>
    </View>
  );
}

function Record({ icon, n, unit, label, onPress }) {
  return (
    <Press onPress={onPress} style={[s.card, { flex: 1 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Image source={IMG[icon]} style={{ width: 30, height: 30 }} /><Text style={{ fontSize: 20, color: '#AAAFB6' }}>›</Text>
      </View>
      <Text style={{ fontSize: 28, fontWeight: '800', color: C.ink, marginTop: 8 }}>{n}<Text style={{ fontSize: 13, color: C.sub }}> {unit}</Text></Text>
      <Text style={{ fontSize: 13, color: C.sub }}>{label}</Text>
    </Press>
  );
}

// 단계 보기 창: 그 정령만 크게. ‹ › 로 열린 단계를 넘겨 본다 (버튼 자리는 늘 남겨 정령이 가운데에 온다)
function StageViewer({ lv, max, onChange, onClose }) {
  return (
    <Modal visible={lv > 0} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.dim} onPress={onClose}>
        {lv > 0 && (
          <Pressable onPress={() => {}}>
            <LinearGradient colors={SKY[lv - 1]} style={s.viewer}>
              <View style={s.lvTop}><Text style={s.lvTopText}>Lv.{lv}</Text></View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Arrow show={lv > 1} text="‹" onPress={() => onChange(lv - 1)} />
                <FloatingSpirit level={lv} size={200} />
                <Arrow show={lv < max} text="›" onPress={() => onChange(lv + 1)} />
              </View>
              <Text style={s.heroName}>{SPIRIT_NAMES[lv - 1]}</Text>
              <Text style={s.heroLeft}>{lv === max ? '지금 내 정령이에요' : '지나온 단계예요'}</Text>
              <Pressable onPress={onClose} style={({ pressed }) => [s.close, pressed && { backgroundColor: '#F0F2F5' }]}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>닫기</Text>
              </Pressable>
            </LinearGradient>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}

// 자물쇠: 고리 + 몸통
const Lock = () => (
  <View style={{ alignItems: 'center' }}>
    <View style={{ width: 12, height: 9, borderWidth: 2, borderBottomWidth: 0, borderColor: '#969CA4', borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />
    <View style={{ width: 16, height: 11, borderRadius: 3, backgroundColor: '#969CA4' }} />
  </View>
);

const Arrow = ({ show, text, onPress }) => (
  <Pressable disabled={!show} onPress={onPress} style={({ pressed }) => [s.arrow, !show && { opacity: 0 }, pressed && { backgroundColor: 'rgba(255,255,255,0.45)' }]}>
    <Text style={{ color: '#fff', fontSize: 26, lineHeight: 28, marginTop: -3 }}>{text}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  hero: { borderRadius: 22, alignItems: 'center', paddingTop: 20, paddingBottom: 22 },
  lvTop: { backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4, zIndex: 2 },
  lvTopText: { fontSize: 15, fontWeight: '800', color: C.ink },
  ring: { width: 232, height: 232, borderRadius: 116, borderWidth: 12, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginTop: -14 },
  heroName: { fontSize: 26, fontWeight: '800', color: '#fff', marginTop: 14, marginBottom: 6 },
  heroLeft: { fontSize: 15, color: 'rgba(255,255,255,0.85)', marginTop: 8 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, shadowColor: '#965A28', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.ink },
  cardRight: { fontSize: 12, color: C.sub },
  task: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.bg, borderRadius: 14, padding: 12, marginBottom: 8 },
  taskMark: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: '#EFE6DC', alignItems: 'center', justifyContent: 'center' },
  taskTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  taskSub: { fontSize: 12, color: C.sub, marginTop: 4 },
  taskTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#ECE4DC', overflow: 'hidden' },
  taskFill: { height: '100%', borderRadius: 4, backgroundColor: C.brand },
  pill: { backgroundColor: C.brandSoft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
  pillText: { fontSize: 12, fontWeight: '700', color: C.brandText },
  stage: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF3E2', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  stageNow: { borderWidth: 3, borderColor: C.brand },
  stageName: { fontSize: 12, color: '#4E565F', marginTop: 8 },
  dim: { flex: 1, backgroundColor: 'rgba(10,12,24,0.78)', alignItems: 'center', justifyContent: 'center' },
  viewer: { width: 320, borderRadius: 28, alignItems: 'center', paddingTop: 20, paddingBottom: 22 },
  arrow: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginHorizontal: 6 },
  close: { marginTop: 18, width: 150, height: 46, borderRadius: 23, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
