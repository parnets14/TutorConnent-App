import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar, Linking, Alert } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { useSite } from '../../services/site';

// Shown in the Contacts and Profile tabs when the user is not logged in.
const COPY = {
  contacts: {
    icon: 'people',
    title: 'Your contacts live here',
    subtitle: 'Login to see the parents whose details you have unlocked and contact them in one tap.',
  },
  profile: {
    icon: 'person',
    title: 'Welcome to TutorConnect',
    subtitle: 'Login or create a free tutor account to unlock parent contacts and manage your profile.',
  },
};

const FEATURES = [
  { icon: 'lock-open-outline',  title: 'Unlock contacts',   text: 'Pay a small fee to get a parent\'s phone number' },
  { icon: 'call-outline',       title: 'Call or WhatsApp',  text: 'Reach parents directly from the app' },
  { icon: 'time-outline',       title: 'Contact history',   text: 'Everything you unlocked, saved in one place' },
  { icon: 'person-circle-outline', title: 'Tutor profile',  text: 'Show your subjects, experience and area' },
];

// Standard app profile page for signed-out users
function GuestProfilePage({ navigation }) {
  const { site } = useSite();
  const contact = site.contact || {};
  const menu = [
    { icon: 'search-outline',        label: 'Browse Requirements', sub: 'See tutor requirements near you', onPress: () => navigation.navigate('Listings') },
    { icon: 'document-text-outline', label: 'Post a Requirement',  sub: 'Free for parents, no account needed', onPress: () => navigation.navigate('PostRequirement') },
    { icon: 'people-outline',        label: 'My Contacts',         sub: 'Login to see unlocked parents', onPress: () => navigation.navigate('MyContacts') },
    { icon: 'headset-outline',       label: 'Contact Support',     sub: contact.email, onPress: () => Linking.openURL(`mailto:${contact.email}`) },
    { icon: 'call-outline',          label: 'Call Us',             sub: contact.phone, onPress: () => Linking.openURL(`tel:${(contact.phone || '').replace(/\s/g, '')}`) },
    { icon: 'information-circle-outline', label: 'About TutorConnect', sub: 'Version 1.0.0',
      onPress: () => Alert.alert('TutorConnect', "India's trusted platform connecting parents with qualified home tutors.\n\nVersion 1.0.0") },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={pstyles.header}>
          <View style={pstyles.blobA} />
          <View style={pstyles.blobB} />
          <View style={pstyles.avatar}><Ionicons name="person" size={42} color={COLORS.primary} /></View>
          <Text style={pstyles.name}>Welcome, Guest</Text>
          <Text style={pstyles.sub}>Login to unlock contacts and manage your profile</Text>
        </View>

        <View style={pstyles.authCard}>
          <TouchableOpacity style={pstyles.loginBtn} onPress={() => navigation.navigate('Login')} activeOpacity={0.85}>
            <Ionicons name="log-in-outline" size={20} color="#fff" />
            <Text style={pstyles.loginText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity style={pstyles.regBtn} onPress={() => navigation.navigate('Register')} activeOpacity={0.85}>
            <Ionicons name="person-add-outline" size={18} color={COLORS.primary} />
            <Text style={pstyles.regText}>Sign Up as Tutor</Text>
          </TouchableOpacity>
        </View>

        <View style={pstyles.card}>
          {menu.map((m, i) => (
            <TouchableOpacity key={m.label} style={[pstyles.item, i < menu.length - 1 && pstyles.itemBorder]} onPress={m.onPress} activeOpacity={0.7}>
              <View style={pstyles.itemIcon}><Ionicons name={m.icon} size={18} color={COLORS.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={pstyles.itemLabel}>{m.label}</Text>
                <Text style={pstyles.itemSub}>{m.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const pstyles = StyleSheet.create({
  header:   { backgroundColor: COLORS.primary, alignItems: 'center', paddingTop: 56, paddingBottom: 60, paddingHorizontal: 24, overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  blobA:    { position: 'absolute', top: -50, right: -40, width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(255,255,255,0.08)' },
  blobB:    { position: 'absolute', bottom: -40, left: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.06)' },
  avatar:   { width: 88, height: 88, borderRadius: 44, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.35)', marginBottom: 12 },
  name:     { fontSize: 21, fontWeight: '800', color: '#fff' },
  sub:      { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4, textAlign: 'center' },
  authCard: { flexDirection: 'row', gap: 10, backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: -28, padding: 12, borderRadius: RADIUS.xl, ...SHADOW.md },
  loginBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 48, borderRadius: RADIUS.md, backgroundColor: COLORS.primary },
  loginText:{ color: '#fff', fontSize: 15, fontWeight: '700' },
  regBtn:   { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 48, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.primaryLight, backgroundColor: COLORS.white },
  regText:  { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  card:     { backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 14, borderRadius: RADIUS.xl, paddingHorizontal: 16, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  item:     { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  itemBorder:{ borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  itemIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  itemLabel:{ fontSize: 14, fontWeight: '700', color: COLORS.text },
  itemSub:  { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
});

export default function GuestProfileScreen({ navigation, route }) {
  if (route?.params?.guestAction !== 'contacts') return <GuestProfilePage navigation={navigation} />;
  const copy = COPY.contacts;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.primaryFaint} />

      <View style={styles.hero}>
        <View style={styles.blobA} />
        <View style={styles.blobB} />
        <View style={styles.iconOuter}>
          <View style={styles.iconInner}><Ionicons name={copy.icon} size={40} color="#fff" /></View>
        </View>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Login')} activeOpacity={0.85}>
          <Ionicons name="log-in-outline" size={20} color="#fff" />
          <Text style={styles.primaryText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.navigate('Register')} activeOpacity={0.85}>
          <Ionicons name="person-add-outline" size={18} color={COLORS.primary} />
          <Text style={styles.outlineText}>Create Tutor Account</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.sectionTitle}>What you get with an account</Text>
        {FEATURES.map(f => (
          <View key={f.title} style={styles.featureRow}>
            <View style={styles.featureIcon}><Ionicons name={f.icon} size={20} color={COLORS.primary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          </View>
        ))}

        <View style={styles.parentCard}>
          <View style={styles.parentIcon}><Ionicons name="document-text-outline" size={22} color="#fff" /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.parentTitle}>Looking for a tutor?</Text>
            <Text style={styles.parentText}>Parents can post a requirement for free, no account needed.</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('PostRequirement')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="arrow-forward-circle" size={32} color={COLORS.primaryLight} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.white },
  scroll:      { paddingBottom: 30 },
  hero:        { backgroundColor: COLORS.primaryFaint, alignItems: 'center', paddingHorizontal: 24, paddingTop: 64, paddingBottom: 32, overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  blobA:       { position: 'absolute', top: -50, right: -40, width: 170, height: 170, borderRadius: 85, backgroundColor: '#DCFCE7' },
  blobB:       { position: 'absolute', bottom: -30, left: -40, width: 120, height: 120, borderRadius: 60, backgroundColor: '#E8FBEE' },
  iconOuter:   { width: 112, height: 112, borderRadius: 56, backgroundColor: 'rgba(57,211,83,0.18)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  iconInner:   { width: 84, height: 84, borderRadius: 42, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', ...SHADOW.md },
  title:       { fontSize: 23, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  subtitle:    { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 21, marginTop: 8, marginBottom: 24 },
  primaryBtn:  { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, ...SHADOW.md },
  primaryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  outlineBtn:  { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.primaryLight, backgroundColor: COLORS.white, marginTop: 10 },
  outlineText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },

  body:        { padding: 20, paddingTop: 26 },
  sectionTitle:{ fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  featureRow:  { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  featureIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  featureTitle:{ fontSize: 14, fontWeight: '700', color: COLORS.text },
  featureText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  parentCard:  { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#020617', borderRadius: RADIUS.xl, padding: 16, marginTop: 22 },
  parentIcon:  { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(57,211,83,0.2)', alignItems: 'center', justifyContent: 'center' },
  parentTitle: { color: '#fff', fontSize: 14, fontWeight: '800' },
  parentText:  { color: '#9CA3AF', fontSize: 12, marginTop: 2, lineHeight: 17 },
});
