import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { IMG } from '../images';
import { allItems, lightsUp, okCount, total, DAYS } from '../logic';
import { C } from '../theme';
import { Chevron, Press, TopBar } from '../parts/common';

const ANSWERS = ['지금도 그래요', '좋았어요', '나아졌어요'];

// 내 기록: 0 답한 항목, 1 내 답으로 켠 불. 줄을 누르면 그 가게 상세
export default function RecordScreen({ data, kind, back, go }) {
  const rows = [];
  for (const r of [...data.restaurants].sort((a, b) => a.distance - b.distance))
    for (const w of allItems(r))
      if (kind === 0 ? w.chosen >= 0 : lightsUp(w) && w.chosen >= 1) rows.push([r, w]);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <TopBar title={kind === 0 ? '답한 항목' : '내가 켠 불'} onBack={back} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {rows.length === 0 && <Text style={{ color: C.sub, marginTop: 24 }}>{kind === 0 ? "아직 답한 항목이 없어요. 식당 상세에서 '요즘은 어때요?'에 답해 보세요." : '아직 내 답으로 켜진 가게가 없어요.'}</Text>}
        {rows.map(([r, w], i) => (
          <Press key={r.name + w.name} onPress={() => go('detail', { name: r.name })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
            {kind === 1 && <Image source={IMG.spirit_1_candle} style={{ width: 32, height: 32 }} />}
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink }}>{r.name}</Text>
              <Text style={{ fontSize: 12, color: '#4E565F', marginTop: 3 }}>
                {kind === 0 ? `${w.name} · 내 답 '${ANSWERS[w.chosen]}'${w.date ? ' · ' + w.date.slice(5).replace('-', '/') : ''}`
                  : `${w.name} · 최근 ${DAYS}일 ${total(w)}명 중 ${okCount(w)}명이 괜찮대요`}
              </Text>
            </View>
            <Chevron color="#AAAFB6" />
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}
