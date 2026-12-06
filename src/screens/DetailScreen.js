import React, { useState } from 'react';
import { Image, LayoutAnimation, Platform, Pressable, ScrollView, StyleSheet, Text, UIManager, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IMG } from '../images';
import { lastSixMonths, lightsUp, okCount, tierOf, total, DAYS } from '../logic';
import { C, LEVEL } from '../theme';
import { Chevron, Press, Stars, TierBadge, TopBar } from '../parts/common';
import VotePanel from '../parts/VotePanel';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) UIManager.setLayoutAnimationEnabledExperimental(true);

// 식당 상세: 홈에서 고른 쪽(가서 먹기/배달)만 보여 준다. (티어 띠) → 불편 리뷰 비율 → 묶음별 불편 항목. 항목을 누르면 펼쳐진다
export default function DetailScreen({ r, kind, back, vote }) {
  const [open, setOpen] = useState(null);
  const tab = r.tabs[kind];
  const level = tab.rate - tab.near >= 3 ? 'MORE' : tab.near - tab.rate >= 3 ? 'LESS' : 'SAME';
  const tier = tierOf(r, kind);
  const light = tab.items.find(lightsUp) || null;
  const groups = [
    ['주의할 점', tab.items.filter((w) => w.level === 'MORE' && !w.improved), C.more],
    ['개선된 점', tab.items.filter((w) => w.improved), C.goodText],
    ['주변 식당과 비슷한 점', tab.items.filter((w) => w.level === 'SAME' && !w.improved), C.same],
    ['오히려 나은 점', tab.items.filter((w) => w.level === 'LESS' && !w.improved), C.goodText],
  ];
  const toggle = (name) => {
    LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
    setOpen(open === name ? null : name);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <TopBar title={r.name} onBack={back} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingHorizontal: 20 }}>
          <View style={{ height: 4 }} />
          {tier.level > 0 ? <TierBanner r={r} tier={tier} kind={kind} /> : light ? <LitBanner w={light} /> : null}

          <View style={[s.summary, { backgroundColor: LEVEL[level].soft }]}>
            <Text style={s.sumTitle}>불편 리뷰 비율</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Text style={[s.sumBig, { color: LEVEL[level].color }]}>{tab.rate}%</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.verdict}>주변 평균 <Text style={{ color: LEVEL[level].color }}>{tab.near}%</Text>
                  {level === 'SAME' ? '와 비슷해요' : level === 'MORE' ? '보다 높아요' : '보다 낮아요'}</Text>
                <Text style={s.sumSub}>{kind} 리뷰 {tab.analyzed}건 중 {tab.mentioned}건</Text>
              </View>
            </View>
          </View>
        </View>

        {groups.map(([title, items, color]) => items.length === 0 ? null : (
          <View key={title}>
            <View style={s.band} />
            <View style={{ paddingHorizontal: 20 }}>
              <Text style={s.groupTitle}>{title} <Text style={{ color }}>{items.length}</Text></Text>
              {items.map((w, i) => (
                <ItemCard key={w.name} w={w} first={i === 0} open={open === w.name} onToggle={() => toggle(w.name)}
                  visitor={kind === '방문' ? '방문자' : '주문자'} onVote={(c) => vote(r.name, kind, w.name, c)} />
              ))}
            </View>
          </View>
        ))}
        <View style={s.band} />
        <Text style={s.foot}>비방글이나 악의적인 리뷰가 포함될 가능성이 높은 1점 리뷰는 제외했어요.{'\n'}%는 불편한 점을 언급한 리뷰 비율, 주변은 반경 1km 평균이에요.</Text>
      </ScrollView>
    </View>
  );
}

// 불편 항목 하나: 아이콘 | 이름(+꼬리표) / 요약 | 비율·주변 ⌄. 펼치면 요즘은 어때요 → 리뷰 두 개 → 사장님 한마디
function ItemCard({ w, first, open, onToggle, visitor, onVote }) {
  const lv = LEVEL[w.level];
  return (
    <View style={[s.item, !first && { borderTopWidth: 1, borderTopColor: C.line }]}>
      <Pressable onPress={onToggle} style={{ flexDirection: 'row', gap: 12 }}>
        <View style={s.iconTile}><Image source={IMG[w.icon]} style={{ width: 34, height: 34 }} resizeMode="contain" /></View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={s.itemName}>{w.name}</Text>
            {w.challenge && (
              <View style={[s.tag, { backgroundColor: w.challenge.success ? C.goodSoft : C.brandSoft }]}>
                <Text style={[s.tagText, { color: w.challenge.success ? C.goodText : C.brandText }]}>{w.challenge.success ? '개선 성공' : '챌린지 ' + w.challenge.day}</Text>
              </View>
            )}
          </View>
          <Text style={s.headline}>{w.headline}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[s.rate, { color: w.level === 'SAME' || w.improved ? C.ink : lv.color }]}>{w.rate}%</Text>
          <Text style={s.avg}>주변 {w.avg}%</Text>
        </View>
        <Chevron dir={open ? 'up' : 'down'} color="#AAAFB6" />
      </Pressable>
      {open && (
        <View>
          <VotePanel item={w} visitor={visitor} onVote={onVote} />
          {w.quotes.length > 0 ? (
            <View style={s.quotes}>
              {w.quotes.slice(0, 2).map((q, i) => <Quote key={i} q={q} />)}
            </View>
          ) : (
            <View style={s.quotes}><Text style={{ color: C.sub, fontSize: 13 }}>분석한 리뷰 중 '{w.name}' 불편을 언급한 리뷰가 없어요.</Text></View>
          )}
          {w.quotes.length > 0 && <Text style={s.allReviews}>리뷰 {w.quotes.length}건 모두 보기 ›</Text>}
          {w.comment && (
            <View style={s.owner}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: C.brandText }}>사장님 한마디</Text>
              <Text style={{ fontSize: 13, color: C.ink, marginTop: 2 }}>{w.comment}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// 리뷰 한 개: 별점·달 / 본문 (불편 부분은 노란 형광펜)
function Quote({ q }) {
  const parts = q.hl && q.text.includes(q.hl) ? q.text.split(q.hl) : [q.text];
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={{ fontSize: 12, color: '#F0B43C' }}>{'★'.repeat(q.star)}<Text style={{ color: '#D9DCE0' }}>{'★'.repeat(5 - q.star)}</Text>
        <Text style={{ color: C.sub }}>  {q.month.replace('-', '.')}</Text></Text>
      <Text style={{ fontSize: 14, color: C.ink, lineHeight: 21, marginTop: 4 }}>
        {parts[0]}{parts.length > 1 && <Text style={{ backgroundColor: '#FFE08A' }}>{q.hl}</Text>}{parts.length > 1 && parts.slice(1).join(q.hl)}
      </Text>
    </View>
  );
}

// 티어 띠: 큰 배지 | 티어 이름 + 별 / 몇 달째 나아졌대요 / 최근 6달 점
function TierBanner({ r, tier, kind }) {
  return (
    <LinearGradient colors={['#1E2442', '#343062']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.banner}>
      <TierBadge level={tier.level} height={46} />
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}><Text style={{ fontSize: 13, color: '#C8CDE4' }}>{kind === '방문' ? '가서 먹기' : '배달'} </Text>{tier.name}</Text>
          <Stars filled={tier.stars} size={14} empty="rgba(255,255,255,0.25)" />
        </View>
        <Text style={{ fontSize: 12, color: '#C8CDE4', marginTop: 3 }}>{tier.streak > 0 ? `${tier.streak}달 연속 나아졌대요` : '지난달은 나아졌대요를 받지 못했어요'}</Text>
        {/* 최근 6달: 불이 켜진 달은 촛불, 못 켠 달은 흐린 촛불 */}
        <Text style={{ fontSize: 11, color: '#C8CDE4', marginTop: 10 }}>최근 6달 불 켜진 달</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          {lastSixMonths(r, kind).map((m) => (
            <View key={m.key} style={{ alignItems: 'center', width: 24 }}>
              <Image source={IMG.spirit_1_candle} style={[{ width: 22, height: 22 }, !m.lit && { tintColor: '#8A8FB0', opacity: 0.45 }]} />
              <Text style={{ fontSize: 10, color: m.lit ? '#fff' : '#8A8FB0', marginTop: 2 }}>{m.month}월</Text>
            </View>
          ))}
        </View>
      </View>
    </LinearGradient>
  );
}

// 티어는 없지만 이번 달 나아졌대요인 가게
function LitBanner({ w }) {
  return (
    <LinearGradient colors={['#1E2442', '#343062']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.banner}>
      <Image source={IMG.spirit_1_candle} style={{ width: 46, height: 46 }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFCE6E' }}>이번 달 나아졌대요</Text>
        <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff', marginTop: 3 }}>'{w.name}' 불편이 나아졌대요</Text>
        <Text style={{ fontSize: 12, color: '#C8CDE4', marginTop: 3 }}>최근 {DAYS}일 손님 {total(w)}명 중 {okCount(w)}명이 괜찮다고 확인했어요</Text>
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  seg: { flexDirection: 'row', backgroundColor: C.brandSoft, borderRadius: 12, padding: 4, marginBottom: 14 },
  segBtn: { flex: 1, height: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  segText: { fontSize: 14, fontWeight: '700', color: C.sub },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, padding: 14, marginBottom: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  summary: { borderRadius: 16, padding: 16, paddingTop: 12 },
  sumTitle: { fontSize: 15, fontWeight: '700', color: C.ink, marginBottom: 2 },
  sumBig: { fontSize: 38, fontWeight: '800' },
  verdict: { fontSize: 15, fontWeight: '700', color: C.ink },
  sumSub: { fontSize: 12, color: '#4E565F', marginTop: 3 },
  band: { height: 10, backgroundColor: '#F2F4F6', marginTop: 18 },
  groupTitle: { fontSize: 18, fontWeight: '800', color: C.ink, marginTop: 18, marginBottom: 4 },
  item: { paddingVertical: 14 },
  iconTile: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#FFF6EC', alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 16, fontWeight: '700', color: C.ink },
  headline: { fontSize: 13, color: '#4E565F', marginTop: 3, lineHeight: 19 },
  rate: { fontSize: 18, fontWeight: '800' },
  avg: { fontSize: 11, color: C.sub, marginTop: 2 },
  tag: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 },
  tagText: { fontSize: 11, fontWeight: '700' },
  quotes: { backgroundColor: C.bg, borderRadius: 14, padding: 12, marginTop: 14 },
  allReviews: { fontSize: 13, fontWeight: '700', color: C.ink, marginTop: 10 },
  owner: { backgroundColor: C.brandSoft, borderRadius: 14, padding: 12, marginTop: 10 },
  foot: { fontSize: 11, color: C.sub, paddingHorizontal: 20, marginTop: 14, lineHeight: 16 },
});
