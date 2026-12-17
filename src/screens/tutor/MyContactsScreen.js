import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
  ActivityIndicator, Linking, RefreshControl, Alert, StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import api from '../../services/api';

const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function ContactCard({ item, navigation }) {
  const [open, setOpen]       = useState(false);
  const [contact, setContact] = useState(null);
  const [busy, setBusy]       = useState(false);
  const enq = item.enquiry || {};

  const toggle = async () => {
    if (open) { setOpen(false); return; }
    setOpen(true);
    if (contact || !enq._id) return;
    setBusy(true);
    try {
      const res = await api.get(`/enquiries/${enq._id}/contact`);
      setContact(res.data.contact);
    } catch (err) {
      setOpen(false);
      Alert.alert('Could not load contact', err.response?.data?.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const call = () => contact?.parentPhone && Linking.openURL(`tel:${contact.parentPhone}`);
  const whatsapp = () => {
    if (!contact?.parentPhone) return;
    const num = contact.parentPhone.replace(/\D/g, '');
    const full = num.length === 10 ? `91${num}` : num;
    Linking.openURL(`https://wa.me/${full}?text=${encodeURIComponent('Hello, I am a tutor from TutorConnect. I saw your tuition requirement and would like to discuss.')}`);
  };
  const mail = () => contact?.parentEmail && Linking.openURL(`mailto:${contact.parentEmail}`);

  return (
    <View style={styles.card}>
      <TouchableOpacity activeOpacity={0.85} onPress={toggle} style={styles.cardHead}>
        <View style={styles.cardIcon}><Ionicons name="lock-open" size={20} color={COLORS.primary} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Class {enq.class} · {enq.board}</Text>
          {(item.progress?.demoDone || item.progress?.parentApproved) && (
            <View style={styles.progressChips}>
              {item.progress.demoDone && <View style={[styles.pChip, { backgroundColor: '#EFF6FF' }]}><Text style={[styles.pChipText, { color: '#2563EB' }]}>Demo done</Text></View>}
              {item.progress.parentApproved && <View style={[styles.pChip, { backgroundColor: '#F5F3FF' }]}><Text style={[styles.pChipText, { color: '#7C3AED' }]}>Parent approved</Text></View>}
            </View>
          )}
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>{enq.area || '—'}</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.metaText}>{fmtDate(item.createdAt)}</Text>
          </View>
        </View>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={COLORS.textMuted} />
      </TouchableOpacity>

      {open && (
        <View style={styles.body}>
          {busy ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 12 }} />
          ) : contact ? (
            <>
              <View style={styles.contactBox}>
                <View style={styles.contactAvatar}>
                  <Text style={styles.contactAvatarText}>{contact.parentName?.charAt(0)?.toUpperCase() || 'P'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.parentName}>{contact.parentName}</Text>
                  <Text style={styles.parentSub}>Parent{contact.studentName ? ` of ${contact.studentName}` : ''}</Text>
                  <Text style={styles.parentPhone}>{contact.parentPhone}</Text>
                  {!!contact.parentEmail && <Text style={styles.parentSub}>{contact.parentEmail}</Text>}
                </View>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.primary }]} onPress={call} activeOpacity={0.85}>
                  <Ionicons name="call" size={16} color="#fff" />
                  <Text style={styles.actionText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#25D366' }]} onPress={whatsapp} activeOpacity={0.85}>
                  <FontAwesome5 name="whatsapp" size={16} color="#fff" brand />
                  <Text style={styles.actionText}>WhatsApp</Text>
                </TouchableOpacity>
                {!!contact.parentEmail && (
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#0F172A' }]} onPress={mail} activeOpacity={0.85}>
                    <Ionicons name="mail" size={16} color="#fff" />
                    <Text style={styles.actionText}>Email</Text>
                  </TouchableOpacity>
                )}
              </View>
            </>
          ) : null}
        </View>
      )}

      <View style={styles.cardFoot}>
        <View style={styles.paid}>
          <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />
          <Text style={styles.paidText}>Paid ₹{Math.round((item.amount || 0) / 100)}</Text>
        </View>
        <TouchableOpacity style={styles.detailsLink} onPress={() => navigation.navigate('ListingDetail', { id: enq._id })}>
          <Text style={styles.detailsText}>Requirement details</Text>
          <Ionicons name="arrow-forward" size={13} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function MyContactsScreen({ navigation }) {
  const [payments, setPayments]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState('');
  const [query, setQuery]           = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await api.get('/payments/my-history');
      setPayments((res.data.payments || []).filter(p => p.status === 'successful' && p.enquiry));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your contacts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    return navigation.addListener('focus', load);
  }, [load, navigation]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(p => `${p.enquiry?.class} ${p.enquiry?.board} ${p.enquiry?.area}`.toLowerCase().includes(q));
  }, [payments, query]);

  const spent = payments.reduce((t, p) => t + (p.amount || 0), 0) / 100;

  const Header = (
    <View>
      <View style={styles.summary}>
        <View style={styles.sumItem}>
          <Text style={styles.sumValue}>{payments.length}</Text>
          <Text style={styles.sumLabel}>Unlocked</Text>
        </View>
        <View style={styles.sumDivider} />
        <View style={styles.sumItem}>
          <Text style={styles.sumValue}>₹{Math.round(spent)}</Text>
          <Text style={styles.sumLabel}>Total Spent</Text>
        </View>
      </View>
      {payments.length > 3 && (
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by class, board or area"
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {!!query && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>My Contacts</Text>
        <Text style={styles.topSub}>Parent details you have unlocked</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 60 }} size="large" />
      ) : error ? (
        <View style={styles.empty}>
          <Ionicons name="cloud-offline-outline" size={56} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>Something went wrong</Text>
          <Text style={styles.emptyDesc}>{error}</Text>
          <TouchableOpacity style={styles.cta} onPress={() => { setLoading(true); load(); }}>
            <Ionicons name="refresh" size={16} color="#fff" />
            <Text style={styles.ctaText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : payments.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="people-outline" size={44} color={COLORS.primary} /></View>
          <Text style={styles.emptyTitle}>No contacts yet</Text>
          <Text style={styles.emptyDesc}>Unlock a requirement and the parent's contact details will show up here.</Text>
          <TouchableOpacity style={styles.cta} onPress={() => navigation.navigate('Listings')}>
            <Ionicons name="search" size={16} color="#fff" />
            <Text style={styles.ctaText}>Browse Requirements</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item._id}
          renderItem={({ item }) => <ContactCard item={item} navigation={navigation} />}
          ListHeaderComponent={Header}
          ListEmptyComponent={<Text style={styles.noMatch}>No contacts match "{query}"</Text>}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.primary} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  topBar:      { backgroundColor: COLORS.white, paddingHorizontal: 20, paddingTop: 48, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  topTitle:    { fontSize: 22, fontWeight: '800', color: COLORS.text },
  topSub:      { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  list:        { padding: 16, paddingBottom: 30 },

  summary:     { flexDirection: 'row', backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, paddingVertical: 16, marginBottom: 14, ...SHADOW.md },
  sumItem:     { flex: 1, alignItems: 'center' },
  sumValue:    { fontSize: 22, fontWeight: '800', color: '#fff' },
  sumLabel:    { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  sumDivider:  { width: 1, backgroundColor: 'rgba(255,255,255,0.25)' },

  search:      { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, height: 44, marginBottom: 14 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  noMatch:     { textAlign: 'center', color: COLORS.textSecondary, marginTop: 30 },

  card:        { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', ...SHADOW.sm },
  cardHead:    { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  cardIcon:    { width: 42, height: 42, borderRadius: 13, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  cardTitle:   { fontSize: 15, fontWeight: '800', color: COLORS.text },
  progressChips:{ flexDirection: 'row', gap: 6, marginTop: 5 },
  pChip:       { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  pChipText:   { fontSize: 10, fontWeight: '700' },
  metaRow:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  metaText:    { fontSize: 12, color: COLORS.textSecondary, flexShrink: 1 },
  dot:         { fontSize: 10, color: COLORS.textMuted },

  body:        { paddingHorizontal: 14, paddingBottom: 14 },
  contactBox:  { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.primaryFaint, borderRadius: RADIUS.lg, padding: 12, borderWidth: 1, borderColor: '#BBF7D0' },
  contactAvatar:{ width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  contactAvatarText:{ color: '#fff', fontSize: 18, fontWeight: '800' },
  parentName:  { fontSize: 15, fontWeight: '800', color: COLORS.text },
  parentSub:   { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  parentPhone: { fontSize: 15, fontWeight: '700', color: COLORS.primary, marginTop: 3 },
  actions:     { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn:   { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 42, borderRadius: RADIUS.md },
  actionText:  { color: '#fff', fontSize: 13, fontWeight: '700' },

  cardFoot:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.borderLight, paddingHorizontal: 14, paddingVertical: 10 },
  paid:        { flexDirection: 'row', alignItems: 'center', gap: 5 },
  paidText:    { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  detailsLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detailsText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },

  empty:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon:   { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle:  { fontSize: 18, fontWeight: '800', color: COLORS.text, marginTop: 8 },
  emptyDesc:   { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  cta:         { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primary, paddingHorizontal: 22, height: 46, borderRadius: RADIUS.md, marginTop: 20, ...SHADOW.sm },
  ctaText:     { color: '#fff', fontSize: 14, fontWeight: '700' },
});
