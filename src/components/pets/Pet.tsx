import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Expression } from '../../game/petEngine';
import { font, useTheme } from '../../themes';
import { PetArt } from './arts';

const NATIVE = Platform.OS !== 'web';

interface Props {
  expression: Expression;
  /** 0..100 : règle la vivacité de l'animation. */
  energy: number;
  size?: number;
  /** Change de valeur à chaque câlin demandé depuis l'extérieur (bouton « Câlin »). */
  hug?: number;
}

function PixelHeart({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 7 7">
      <Path fill="#3b2140" d="M1 0h2v1h1v-1h2v1h1v3h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-3h1z" />
      <Path fill="#ff5c8a" d="M1 1h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1h-1z" />
      <Path fill="#ffd0dc" d="M1 1h1v1h-1z" />
    </Svg>
  );
}

/** Glouki animé : respire, rebondit, et reçoit des câlins quand on le touche. */
export function Pet({ expression, energy, size = 220, hug = 0 }: Props) {
  const t = useTheme();
  const bob = useRef(new Animated.Value(0)).current;
  const jump = useRef(new Animated.Value(0)).current;
  const heart = useRef(new Animated.Value(0)).current;
  const [hearts, setHearts] = useState(0);
  const [frame, setFrame] = useState(0);
  const lastHug = useRef(hug);

  // Plus d'énergie = rythme plus rapide. Endormi = respiration lente.
  const duration = expression === 'sleepy' ? 2600 : 1600 - Math.min(100, energy) * 8;

  useEffect(() => {
    if (t.steps || t.id === 'riso') {
      // Pixel : deux images qui alternent. Riso : le repérage des encres « bouge ».
      const id = setInterval(() => setFrame((f) => 1 - f), t.steps ? duration / 2 : 700);
      return () => clearInterval(id);
    }
    return undefined;
  }, [t.steps, t.id, duration]);

  useEffect(() => {
    if (t.steps) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(bob, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob, duration, t.steps]);

  const doHug = () => {
    if (expression === 'egg') return;
    setHearts((h) => h + 1);
    jump.setValue(0);
    heart.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(jump, { toValue: 1, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
        Animated.timing(jump, { toValue: 0, duration: 260, easing: Easing.bounce, useNativeDriver: NATIVE }),
      ]),
      Animated.timing(heart, { toValue: 1, duration: 900, useNativeDriver: NATIVE }),
    ]).start();
  };

  useEffect(() => {
    if (hug !== lastHug.current) {
      lastHug.current = hug;
      doHug();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hug]);

  const amplitude = expression === 'sleepy' ? 2 : 4 + energy / 12;
  const lift = Animated.multiply(jump, -30);
  const transform = t.steps
    ? [
        { translateY: Animated.add(lift, frame ? -Math.round(size / 20) : 0) },
        { rotate: expression === 'dizzy' ? (frame ? '-5deg' : '5deg') : '0deg' },
      ]
    : [
        { translateY: Animated.add(Animated.multiply(bob, -amplitude), lift) },
        expression === 'dizzy'
          ? { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-7deg', '7deg'] }) }
          : { scaleX: bob.interpolate({ inputRange: [0, 1], outputRange: [1.03, 0.98] }) },
      ];

  const pixelHearts = t.steps;

  return (
    <Pressable onPress={doHug} accessibilityRole="button" accessibilityLabel="Faire un câlin à la créature">
      <View style={{ width: size, height: size }}>
        <Animated.View style={{ transform }}>
          <PetArt style={t.id} expression={expression} size={size} offset={frame ? 4 : 7} />
        </Animated.View>
        {hearts > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.heart,
              {
                opacity: heart.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
                transform: [{ translateY: heart.interpolate({ inputRange: [0, 1], outputRange: [0, -50] }) }],
              },
            ]}
          >
            {pixelHearts ? <PixelHeart size={28} /> : <Text style={{ fontSize: 32, color: t.c.accent }}>♥</Text>}
          </Animated.View>
        )}
      </View>
      {t.id === 'classic' && hearts > 0 && (
        <Text style={[font(t, 'body', 12), { color: t.c.textDim, textAlign: 'center', marginTop: 2 }]}>
          {hearts} câlin{hearts > 1 ? 's' : ''}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heart: { position: 'absolute', top: 10, right: 30 },
});
