import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Linking, StatusBar, RefreshControl,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { getStoredAuth, clearStoredAuth, setStoredAuth } from '../../store/authStore';
import { useAuth } from '../../store/AuthContext';
import api from '../../services/api';
import { useSite } from '../../services/site';

const FIELDS = ['name', 'phone', 'email', 'gender', 'qualifications', 'experience', 'teachingMode', 'area', 'subjects'];
const filled = (u, k) => (Array.isArray(u?.[k]) ? u[k].length > 0 : !!u?.[k]);

export default function ProfileScreen({ navigation }) {
  const { refreshAuth } = useAuth();
  const { site } = useSite();
  const contact = site.contact || {};
  const [user, setUser]             = useState(null);
  const [unlocked, setUnlocked]     = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const auth = await getStoredAuth();
    setUser(auth.user);
    try {
      const me = await api.get('/auth/tutor/me');
      if (me.data?.tutor) {
        setUser(me.data.tutor);
        await setStoredAuth(auth.token, me.data.tutor, 'tutor');
      }
    } catch {}
    try {
      const h = await api.get('/payments/my-history');
      setUnlocked((h.data.payments || []).filter(p => p.status === 'successful').length);
    } catch {}
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load();
    return navigation.addListener('focus', load);
  }, [load, navigation]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await clearStoredAuth();
          await refreshAuth();
          navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
        },
      },
    ]);
  };

  const done = FIELDS.filter(k => filled(user, k)).length;
  const pct  = Math.round((done / FIELDS.length) * 100);

  const details = [
    { icon: 'male-female-outline', label: 'Gender',         value: user?.gender },
    { icon: 'ribbon-outline',      label: 'Qualifications', value: user?.qualifications },
    { icon: 'briefcase-outline',   label: 'Experience',     value: user?.experience },
    { icon: 'laptop-outline',      label: 'Teaching Mode',  value: user?.teachingMode },
    { icon: 'location-outline',    label: 'Area',           value: user?.area },
  ];

  const menu = [
    { icon: 'people-outline',      label: 'My Contacts',        sub: 'Parents you have unlocked',  onPress: () => navigation.navigate('MyContacts') },
    { icon: 'search-outline',      label: 'Browse Requirements', sub: 'Find new students',          onPress: () => navigation.navigate('Listings') },
    { icon: 'document-text-outline', label: 'Post a Requirement', sub: 'Free for parents',          onPress: () => navigation.navigate('PostRequirement') },
    { icon: 'headset-outline',     label: 'Contact Support',    sub: contact.email, onPress: () => Linking.openURL(`mailto:${contact.email}`) },
    { icon: 'call-outline',        label: 'Call Us',            sub: contact.phone, onPress: () => Linking.openURL(`tel:${(contact.phone || '').replace(/\s/g, '')}`) },
    { icon: 'information-circle-outline', label: 'About TutorConnect', sub: 'Version 1.0.0',
      onPress: () => Alert.alert('TutorConnect', "India's trusted platform connecting parents with qualified home tutors.\n\nVersion 1.0.0") },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor="#fff" colors={[COLORS.primary]} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.blobA} />
          <View style={styles.blobB} />
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || 'T'}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'Tutor'}</Text>
          <View style={styles.chip}>
            <Ionicons name="shield-checkmark" size={13} color="#fff" />
            <Text style={styles.chipText}>Tutor Account</Text>
          </View>
          <View style={styles.headRow}>
            <Ionicons name="call-outline" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.headText}>{user?.phone || '—'}</Text>
          </View>
          {!!user?.email && (
            <View style={styles.headRow}>
              <Ionicons name="mail-outline" size={14} color="rgba(255,255,255,0.85)" />
              <Text style={styles.headText}>{user.email}</Text>
            </View>
          )}
        </View>

        {/* Stat cards */}
        <View style={styles.stats}>
          <TouchableOpacity style={styles.stat} activeOpacity={0.85} onPress={() => navigation.navigate('MyContacts')}>
            <Ionicons name="lock-open" size={20} color={COLORS.primary} />
            <Text style={styles.statValue}>{unlocked}</Text>
            <Text style={styles.statLabel}>Contacts Unlocked</Text>
          </TouchableOpacity>
          <View style={styles.stat}>
            <Ionicons name="book" size={20} color={COLORS.primary} />
            <Text style={styles.statValue}>{user?.subjects?.length || 0}</Text>
            <Text style={styles.statLabel}>Subjects</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="checkmark-done" size={20} color={COLORS.primary} />
            <Text style={styles.statValue}>{pct}%</Text>
            <Text style={styles.statLabel}>Profile Done</Text>
          </View>
        </View>

        {/* Completion prompt */}
        {pct < 100 && (
          <TouchableOpacity style={styles.completion} activeOpacity={0.9} onPress={() => navigation.navigate('EditProfile')}>
            <View style={{ flex: 1 }}>
              <Text style={styles.completionTitle}>Complete your profile</Text>
              <View style={styles.barBg}><View style={[styles.barFill, { width: `${pct}%` }]} /></View>
              <Text style={styles.completionSub}>A complete profile builds trust with parents.</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        )}

        {/* Details */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Profile Details</Text>
            <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('EditProfile')} activeOpacity={0.8}>
              <Ionicons name="create-outline" size={15} color={COLORS.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          {details.map((d, i) => (
            <View key={d.label} style={[styles.row, i < details.length - 1 && styles.rowBorder]}>
              <View style={styles.rowIcon}><Ionicons name={d.icon} size={16} color={COLORS.primary} /></View>
              <Text style={styles.rowLabel}>{d.label}</Text>
              <Text style={[styles.rowValue, !d.value && { color: COLORS.textMuted }]} numberOfLines={1}>{d.value || 'Not added'}</Text>
            </View>
          ))}
          <Text style={styles.subjLabel}>Subjects</Text>
          {user?.subjects?.length ? (
            <View style={styles.subjWrap}>
              {user.subjects.map(s => (
                <View key={s} style={styles.subjChip}><Text style={styles.subjText}>{s}</Text></View>
              ))}
            </View>
          ) : (
            <Text style={styles.rowValueMuted}>No subjects added yet</Text>
          )}
        </View>

        {/* Menu */}
        <View style={styles.card}>
          {menu.map((m, i) => (
            <TouchableOpacity
              key={m.label}
              style={[styles.menuItem, i < menu.length - 1 && styles.rowBorder]}
              onPress={m.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.rowIcon}><Ionicons name={m.icon} size={18} color={COLORS.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.menuLabel}>{m.label}</Text>
                <Text style={styles.menuSub}>{m.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logout} onPress={handleLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header:      { backgroundColor: COLORS.primary, alignItems: 'center', paddingTop: 56, paddingBottom: 56, overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  blobA:       { position: 'absolute', top: -50, right: -40, width: 170, height: 170, borderRadius: 85, backgroundColor: 'rgba(255,255,255,0.08)' },
  blobB:       { position: 'absolute', bottom: -40, left: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.06)' },
  avatar:      { width: 88, height: 88, borderRadius: 44, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.35)', marginBottom: 12 },
  avatarText:  { fontSize: 34, fontWeight: '800', color: COLORS.primary },
  name:        { fontSize: 21, fontWeight: '800', color: '#fff' },
  chip:        { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full, marginTop: 8, marginBottom: 10 },
  chipText:    { color: '#fff', fontSize: 11, fontWeight: '700' },
  headRow:     { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  headText:    { color: 'rgba(255,255,255,0.9)', fontSize: 13 },

  stats:       { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: -34 },
  stat:        { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, paddingVertical: 14, alignItems: 'center', ...SHADOW.md },
  statValue:   { fontSize: 20, fontWeight: '800', color: COLORS.text, marginTop: 6 },
  statLabel:   { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },

  completion:  { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 14, padding: 14, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: '#BBF7D0' },
  completionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  barBg:       { height: 6, borderRadius: 3, backgroundColor: '#E5E7EB', marginVertical: 8, overflow: 'hidden' },
  barFill:     { height: 6, borderRadius: 3, backgroundColor: COLORS.primaryLight },
  completionSub:{ fontSize: 11, color: COLORS.textSecondary },

  card:        { backgroundColor: COLORS.white, marginHorizontal: 16, marginTop: 14, borderRadius: RADIUS.xl, padding: 16, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  cardHead:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  cardTitle:   { fontSize: 16, fontWeight: '800', color: COLORS.text },
  editBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.primaryBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full },
  editText:    { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  row:         { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  rowBorder:   { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  rowIcon:     { width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  rowLabel:    { fontSize: 13, color: COLORS.textSecondary, width: 100 },
  rowValue:    { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.text, textAlign: 'right' },
  rowValueMuted:{ fontSize: 13, color: COLORS.textMuted },
  subjLabel:   { fontSize: 13, color: COLORS.textSecondary, marginTop: 12, marginBottom: 8 },
  subjWrap:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  subjChip:    { backgroundColor: COLORS.primaryBg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full },
  subjText:    { fontSize: 12, fontWeight: '600', color: COLORS.primary },

  menuItem:    { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  menuLabel:   { fontSize: 14, fontWeight: '700', color: COLORS.text },
  menuSub:     { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },

  logout:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 16, marginTop: 16, height: 50, borderRadius: RADIUS.md, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  logoutText:  { color: COLORS.error, fontSize: 15, fontWeight: '700' },
});
