import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { IMG, SPIRIT_FILES, TIER_FILES, TIER_RATIO } from '../images';
import { C } from '../theme';

// 가게 티어 배지: 높이를 맞추고 날개만큼 넓어진다
export function TierBadge({ level, height = 20, style }) {
  if (!level) return null;
  return <Image source={IMG[TIER_FILES[level - 1]]} style={[{ height, width: height * TIER_RATIO[level - 1] }, style]} resizeMode="contain" />;
}

// 별 줄 (★★☆)
export function Stars({ filled, total = 3, size = 14, empty = '#E3E6EA' }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {Array.from({ length: total }).map((_, i) => (
        <Text key={i} style={{ fontSize: size, lineHeight: size + 2, color: i < filled ? '#FFBE32' : empty }}>★</Text>
      ))}
    </View>
  );
}

// 위아래로 둥실 떠 있는 정령
export function FloatingSpirit({ level, size = 120, style }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: -5, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [y]);
  return (
    <Animated.Image source={IMG[SPIRIT_FILES[level - 1]]} resizeMode="contain"
      style={[{ width: size, height: size, transform: [{ translateY: y }] }, style]} />
  );
}

// 화면 위 줄: ‹ 뒤로 + 가운데 제목
export function TopBar({ title, onBack, bg = '#fff' }) {
  return (
    <View style={[s.bar, { backgroundColor: bg }]}>
      <Pressable onPress={onBack} hitSlop={10} style={({ pressed }) => [s.back, pressed && { opacity: 0.5 }]}>
        <Text style={s.backText}>‹</Text>
      </Pressable>
      <Text style={s.title}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  );
}

// 누르면 살짝 어두워지는 카드
export function Press({ onPress, style, children, pressedStyle }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [style, pressed && (pressedStyle || { opacity: 0.75 })]}>
      {children}
    </Pressable>
  );
}

export const Chevron = ({ dir = 'right', color = C.ink, size = 18 }) => (
  <Text style={{ fontSize: size, color, lineHeight: size + 2, fontWeight: '600' }}>{dir === 'right' ? '›' : dir === 'down' ? '⌄' : '⌃'}</Text>
);

const s = StyleSheet.create({
  bar: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 32, lineHeight: 34, color: C.ink, marginTop: -4 },
  title: { fontSize: 17, fontWeight: '700', color: C.ink },
});
