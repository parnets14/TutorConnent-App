import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, StatusBar } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, SHADOW } from '../utils/colors';

// Shown for a moment when the app opens, while the saved login is checked.
export default function SplashScreen() {
  const logo = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const dots = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logo, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(dots, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(dots, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ).start();
  }, [logo, text, dots]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.blobA} />
      <View style={styles.blobB} />

      <Animated.View style={[styles.logoWrap, { opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }]}>
        <View style={styles.logoBox}>
          <Ionicons name="school" size={52} color={COLORS.primary} />
        </View>
      </Animated.View>

      <Animated.View style={{ opacity: text, transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }], alignItems: 'center' }}>
        <Text style={styles.name}>Tutor<Text style={{ color: '#BBF7D0' }}>Connect</Text></Text>
        <Text style={styles.tagline}>Find the Right Tutor · Build a Brighter Tomorrow</Text>
      </Animated.View>

      <Animated.View style={[styles.loader, { opacity: dots.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }]}>
        <View style={styles.dot} /><View style={styles.dot} /><View style={styles.dot} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  blobA:     { position: 'absolute', top: -90, right: -70, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.08)' },
  blobB:     { position: 'absolute', bottom: -80, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.06)' },
  logoWrap:  { marginBottom: 22 },
  logoBox:   { width: 110, height: 110, borderRadius: 34, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...SHADOW.md },
  name:      { fontSize: 32, fontWeight: '800', color: '#fff' },
  tagline:   { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 6, textAlign: 'center', paddingHorizontal: 30 },
  loader:    { position: 'absolute', bottom: 60, flexDirection: 'row', gap: 8 },
  dot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
});
