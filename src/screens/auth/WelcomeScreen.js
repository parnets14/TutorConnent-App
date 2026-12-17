import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, StatusBar, ScrollView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { setSeenWelcome } from '../../store/authStore';

// First screen a new user sees (once). Login, create an account or just look around.
export default function WelcomeScreen({ navigation }) {
  useEffect(() => { setSeenWelcome(); }, []);

  const goGuest = () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });

  const points = [
    { icon: 'shield-checkmark-outline', text: 'Verified requirements from real parents' },
    { icon: 'location-outline',         text: 'Find students near you' },
    { icon: 'call-outline',             text: 'Call or WhatsApp parents directly' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.primaryFaint} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <View style={styles.blobA} />
          <View style={styles.blobB} />
          <View style={styles.brandRow}>
            <View style={styles.logo}><Ionicons name="school" size={20} color="#fff" /></View>
            <Text style={styles.brand}>Tutor<Text style={{ color: COLORS.primaryLight }}>Connect</Text></Text>
          </View>
          <Image source={require('../../assets/hero-image.jpg')} style={styles.image} resizeMode="contain" />
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>Find the right <Text style={{ color: COLORS.primary }}>students</Text>, close to home</Text>
          <Text style={styles.sub}>Browse verified tutoring requirements and connect with parents in your area.</Text>

          {points.map(p => (
            <View key={p.text} style={styles.pointRow}>
              <View style={styles.pointIcon}><Ionicons name={p.icon} size={18} color={COLORS.primary} /></View>
              <Text style={styles.pointText}>{p.text}</Text>
            </View>
          ))}

          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Login')} activeOpacity={0.85}>
            <Ionicons name="log-in-outline" size={20} color="#fff" />
            <Text style={styles.primaryText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.navigate('Register')} activeOpacity={0.85}>
            <Ionicons name="person-add-outline" size={18} color={COLORS.primary} />
            <Text style={styles.outlineText}>Create Tutor Account</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.guestBtn} onPress={goGuest} activeOpacity={0.7}>
            <Text style={styles.guestText}>Continue as guest</Text>
            <Ionicons name="arrow-forward" size={15} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.white },
  scroll:     { flexGrow: 1 },
  top:        { backgroundColor: COLORS.primaryFaint, paddingTop: 46, paddingBottom: 10, alignItems: 'center', overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  blobA:      { position: 'absolute', top: -60, right: -50, width: 180, height: 180, borderRadius: 90, backgroundColor: '#DCFCE7' },
  blobB:      { position: 'absolute', bottom: -30, left: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: '#E8FBEE' },
  brandRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', paddingHorizontal: 20 },
  logo:       { width: 36, height: 36, borderRadius: 11, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  brand:      { fontSize: 18, fontWeight: '800', color: COLORS.text },
  image:      { width: '90%', height: 210, marginTop: 8 },

  body:       { padding: 22, paddingTop: 24 },
  title:      { fontSize: 26, fontWeight: '800', color: COLORS.text, lineHeight: 33 },
  sub:        { fontSize: 14, color: COLORS.textSecondary, lineHeight: 21, marginTop: 8, marginBottom: 18 },
  pointRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  pointIcon:  { width: 36, height: 36, borderRadius: 11, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  pointText:  { flex: 1, fontSize: 13.5, color: COLORS.text, fontWeight: '500' },

  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, marginTop: 20, ...SHADOW.md },
  primaryText:{ color: '#fff', fontSize: 15, fontWeight: '700' },
  outlineBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.primaryLight, backgroundColor: COLORS.white, marginTop: 10 },
  outlineText:{ color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  guestBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 16 },
  guestText:  { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
});
