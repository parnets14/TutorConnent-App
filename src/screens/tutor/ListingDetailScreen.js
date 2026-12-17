import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Linking,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import api from '../../services/api';
import { useSite } from '../../services/site';

export default function ListingDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [listing, setListing]         = useState(null);
  const [loading, setLoading]         = useState(true);
  const [contact, setContact]         = useState(null);
  const [paymentStep, setPaymentStep] = useState('idle');
  const [termsAccepted, setTerms]     = useState(false);
  const [accessFee, setAccessFee]     = useState(0);
  const [termsText, setTermsText]     = useState('');
  const [paying, setPaying]           = useState(false);
  const [progress, setProgress]       = useState({ demoDone: false, parentApproved: false });
  const [savingProgress, setSavingProgress] = useState(false);
  const { site } = useSite();
  const [payMode, setPayMode]           = useState('booking'); // 'booking' = Book Now, 'gateway' = online payment
  const booking = payMode === 'booking';

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/enquiries/${id}`);
        setListing(res.data.enquiry);
        setAccessFee(res.data.accessFee || 10000);
        setPayMode(res.data.paymentMode || 'booking');
        setTermsText(res.data.termsAndConditions || 'This fee is non-refundable.');
        if (res.data.enquiry.hasAccess) {
          const cr = await api.get(`/enquiries/${id}/contact`);
          setContact(cr.data.contact);
      setProgress(cr.data.progress || { demoDone: false, parentApproved: false });
        }
      } catch {
        Alert.alert('Error', 'Listing not found');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handlePayment = async () => {
    if (!termsAccepted) { Alert.alert('Terms Required', 'Please accept the terms first.'); return; }
    setPaying(true);
    try {
      if (booking) {
        // Test payment: succeeds instantly, no real money (until the gateway is live)
        await api.post('/payments/book', { enquiryId: id });
      } else {
        // TODO(payments): add the Razorpay checkout here
        //   1. POST /payments/initiate { enquiryId }
        //   2. open the Razorpay checkout with the returned order
        //   3. POST /payments/verify with the Razorpay response
        throw new Error('Online payment is not available yet.');
      }
      const cr = await api.get(`/enquiries/${id}/contact`);
      setContact(cr.data.contact);
      setProgress(cr.data.progress || { demoDone: false, parentApproved: false });
      setListing(l => ({ ...l, hasAccess: true }));
      setPaymentStep('success');
    } catch (err) {
      if (err.response?.status === 401) {
        Alert.alert('Login required', 'Please login as a tutor to continue.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login') },
        ]);
      } else {
        Alert.alert('Payment failed', err.response?.data?.message || err.message || 'Please try again.');
      }
    } finally {
      setPaying(false);
    }
  };

  const toggleProgress = async (key) => {
    setSavingProgress(true);
    try {
      const res = await api.put(`/enquiries/${id}/progress`, { [key]: !progress[key] });
      setProgress(res.data.progress);
    } catch (err) {
      Alert.alert('Could not save', err.response?.data?.message || 'Please try again.');
    } finally { setSavingProgress(false); }
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.primary} size="large" />
    </View>
  );
  if (!listing) return null;

  const feeRupees = Math.round(accessFee / 100);

  const detailRows = [
    { icon: <Ionicons name="location-outline" size={18} color={COLORS.primary} />, label: 'Location', value: `${listing.area}, ${listing.pincode}` },
    { icon: <MaterialIcons name="currency-rupee" size={18} color={COLORS.primary} />, label: 'Monthly Budget', value: `₹ ${listing.budgetPerMonth?.toLocaleString()} / month` },
    { icon: <Ionicons name="person-outline" size={18} color={COLORS.primary} />, label: 'Preferred Tutor', value: listing.preferredTutor },
    { icon: <Ionicons name="time-outline" size={18} color={COLORS.primary} />, label: 'Timings', value: listing.preferredTimings || 'Flexible' },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.verifiedRow}>
          <MaterialIcons name="verified" size={15} color={COLORS.primary} />
          <Text style={styles.verifiedText}>Verified Requirement</Text>
        </View>
        <Text style={styles.heroTitle}>Class {listing.class} · {listing.board}</Text>
        <Text style={styles.heroSubjects}>{listing.subjects?.join(' · ')}</Text>
      </View>

      {/* Unlocked contact: first thing after the title, no scrolling needed */}
      {listing.hasAccess && contact && (
        <View style={styles.contactCard}>
          <View style={styles.contactTop}>
            <Ionicons name="lock-open" size={13} color={COLORS.primary} />
            <Text style={styles.contactTopText}>Contact unlocked</Text>
          </View>
          <View style={styles.parentRow}>
            <View style={styles.parentAvatar}>
              <Text style={styles.parentAvatarText}>{contact.parentName?.charAt(0)?.toUpperCase() || 'P'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.parentName} numberOfLines={1}>{contact.parentName}</Text>
              <Text style={styles.parentSub} numberOfLines={1}>
                Parent{contact.studentName ? ` of ${contact.studentName}` : ''}{contact.parentEmail ? ` · ${contact.parentEmail}` : ''}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.phoneBox} activeOpacity={0.8} onPress={() => Linking.openURL(`tel:${contact.parentPhone}`)}>
            <Text style={styles.phoneText}>{contact.parentPhone}</Text>
            <Ionicons name="call-outline" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
          <View style={styles.contactActions}>
            <TouchableOpacity style={[styles.contactAction, { backgroundColor: COLORS.primary }]} activeOpacity={0.85}
              onPress={() => Linking.openURL(`tel:${contact.parentPhone}`)}>
              <Ionicons name="call" size={16} color="#fff" />
              <Text style={styles.contactActionText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.contactAction, { backgroundColor: '#25D366' }]} activeOpacity={0.85}
              onPress={() => {
                const d = (contact.parentPhone || '').replace(/\D/g, '');
                const num = d.length === 10 ? `91${d}` : d;
                Linking.openURL(`https://wa.me/${num}?text=${encodeURIComponent(`Hello ${contact.parentName}, I am a tutor from TutorConnect. I saw your requirement for Class ${listing.class} and would like to discuss.`)}`);
              }}>
              <FontAwesome5 name="whatsapp" size={16} color="#fff" brand />
              <Text style={styles.contactActionText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.progressWrap}>
            <Text style={styles.progressTitle}>Track your progress</Text>
            <View style={styles.progressRow}>
              {[
                { key: 'demoDone',       label: 'Demo Class Done', at: progress.demoDoneAt },
                { key: 'parentApproved', label: 'Parent Approved', at: progress.parentApprovedAt },
              ].map(b => {
                const done = !!progress[b.key];
                return (
                  <TouchableOpacity
                    key={b.key}
                    style={[styles.progressBtn, done && styles.progressBtnDone]}
                    onPress={() => toggleProgress(b.key)}
                    disabled={savingProgress}
                    activeOpacity={0.85}
                  >
                    <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={done ? COLORS.primary : '#D1D5DB'} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.progressLabel, done && { color: COLORS.primary }]} numberOfLines={1}>{b.label}</Text>
                      <Text style={styles.progressSub}>
                        {done ? (b.at ? new Date(b.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Done') : 'Tap when done'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* Detail grid */}
      <View style={styles.detailGrid}>
        {detailRows.map((row, i) => (
          <View key={i} style={styles.detailCard}>
            <View style={styles.detailIconBox}>{row.icon}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>{row.label}</Text>
              <Text style={styles.detailValue}>{row.value}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Additional Requirements */}
      {listing.comments && (
        <View style={styles.infoCard}>
          <View style={styles.infoCardRow}>
            <View style={styles.infoCardIcon}>
              <Ionicons name="document-text-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoCardLabel}>Additional Requirements</Text>
              <Text style={styles.infoCardValue}>{listing.comments}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Important Note (hidden once unlocked) */}
      {!listing.hasAccess && (
      <View style={styles.noteCard}>
        <Ionicons name="bulb-outline" size={20} color={COLORS.warning} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.noteTitle}>Important Note</Text>
          <Text style={styles.noteText}>This is a verified requirement. Read details carefully before unlocking contact information.</Text>
        </View>
      </View>
      )}

      {/* ── Contact Section ─────────────────────────────────────────────── */}
      {listing.hasAccess && contact ? null : listing.hasAccess ? (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={{ color: COLORS.textSecondary, marginTop: 8, fontSize: 12 }}>Loading contact details...</Text>
        </View>

      ) : paymentStep === 'idle' ? (
        /* Locked */
        <View style={styles.lockedCard}>
          <View style={styles.lockedTop}>
            <View style={styles.lockedIconBox}>
              <MaterialIcons name="phone" size={26} color={COLORS.textMuted} />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.lockedTitle}>Contact Details are Hidden</Text>
              <Text style={styles.lockedSubtitle}>Pay a small fee to unlock the parent's phone number and connect directly.</Text>
            </View>
          </View>
          <View style={styles.lockedFooter}>
            <TouchableOpacity style={styles.unlockBtn} onPress={() => setPaymentStep('confirm')} activeOpacity={0.85}>
              <MaterialIcons name="lock" size={16} color="#fff" />
              <Text style={styles.unlockBtnText}>View Contact Details</Text>
            </TouchableOpacity>
            <View style={styles.secureTag}>
              <MaterialIcons name="verified-user" size={14} color={COLORS.primary} />
              <View>
                <Text style={styles.secureText}>Safe & Secure</Text>
                <Text style={styles.secureSubText}>Verified Only</Text>
              </View>
            </View>
          </View>
        </View>

      ) : paymentStep === 'confirm' ? (
        /* Confirm */
        <View style={styles.confirmCard}>
          <Text style={styles.confirmTitle}>Confirm Payment</Text>
          <Text style={styles.confirmDesc}>
            You'll pay <Text style={{ fontWeight: '800', color: COLORS.text }}>₹{feeRupees}</Text> to unlock contact details.
            {booking ? '\nTest mode: no real money is charged.' : ''}
          </Text>
          <View style={styles.termsBox}>
            <Text style={styles.termsText}>{termsText}</Text>
          </View>
          <TouchableOpacity onPress={() => setTerms(!termsAccepted)} style={styles.checkRow} activeOpacity={0.8}>
            <View style={[styles.checkbox, termsAccepted && styles.checkboxActive]}>
              {termsAccepted && <MaterialIcons name="check" size={13} color="#fff" />}
            </View>
            <Text style={styles.checkLabel}>I have read and agree to the Terms & Conditions</Text>
          </TouchableOpacity>
          <View style={styles.confirmBtns}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setPaymentStep('idle')}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.payBtn, (!termsAccepted || paying) && styles.payBtnDisabled]}
              onPress={handlePayment} disabled={!termsAccepted || paying} activeOpacity={0.85}>
              {paying ? <ActivityIndicator color="#fff" /> : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <MaterialIcons name="lock-open" size={16} color="#fff" />
                  <Text style={styles.payBtnText}>Pay ₹{feeRupees}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Tips */}
      <View style={styles.tipsCard}>
        <View style={styles.tipsHeader}>
          <FontAwesome5 name="graduation-cap" size={16} color={COLORS.primary} />
          <Text style={styles.tipsTitle}>Tips for Tutors</Text>
        </View>
        {[
          'Read the full requirement carefully',
          'Check if the location and timings suit you',
          'Unlock contact details to speak directly with the parent',
        ].map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <MaterialIcons name="check-circle" size={15} color={COLORS.primary} />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      {/* About sidebar info */}
      <View style={styles.aboutCard}>
        <View style={styles.tipsHeader}>
          <Ionicons name="information-circle-outline" size={18} color={COLORS.primary} />
          <Text style={styles.tipsTitle}>About This Requirement</Text>
        </View>
        {[
          { label: 'Class',           value: listing.class },
          { label: 'Board',           value: listing.board },
          { label: 'Subjects',        value: listing.subjects?.join(', ') },
          { label: 'Area',            value: `${listing.area}, ${listing.pincode}` },
          { label: 'Budget',          value: `₹${listing.budgetPerMonth?.toLocaleString()} / month` },
          { label: 'Preferred Tutor', value: listing.preferredTutor },
          { label: 'Timings',         value: listing.preferredTimings || 'Flexible' },
          { label: 'Posted On',       value: new Date(listing.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
        ].map((row, i, arr) => (
          <View key={i} style={[styles.aboutRow, i < arr.length - 1 && styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>{row.label}</Text>
            <Text style={styles.aboutValue}>{row.value}</Text>
          </View>
        ))}
      </View>

      {/* Need help */}
      <View style={styles.helpCard}>
        <View style={styles.helpIcon}><Ionicons name="headset-outline" size={20} color={COLORS.primary} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.helpTitle}>Need Help?</Text>
          <Text style={styles.helpSub}>Contact our support team if you have any questions.</Text>
        </View>
        <TouchableOpacity style={styles.helpBtn} onPress={() => Linking.openURL(`mailto:${site.contact?.email}`)}>
          <Text style={styles.helpBtnText}>Email</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: COLORS.background },
  center:          { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  hero:            { backgroundColor: COLORS.white, padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  verifiedRow:     { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  verifiedText:    { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  heroTitle:       { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  heroSubjects:    { fontSize: 14, fontWeight: '600', color: COLORS.primary, marginBottom: 6 },
  heroDesc:        { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  detailGrid:      { flexDirection: 'row', flexWrap: 'wrap', padding: 10, gap: 8 },
  detailCard:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 12, width: '48%', borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  detailIconBox:   { width: 36, height: 36, backgroundColor: COLORS.primaryBg, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  detailLabel:     { fontSize: 10, color: COLORS.textMuted, marginBottom: 2 },
  detailValue:     { fontSize: 12, fontWeight: '700', color: COLORS.text },
  infoCard:        { backgroundColor: COLORS.white, marginHorizontal: 10, borderRadius: RADIUS.lg, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  infoCardRow:     { flexDirection: 'row', gap: 10 },
  infoCardIcon:    { width: 36, height: 36, backgroundColor: COLORS.primaryBg, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  infoCardLabel:   { fontSize: 11, color: COLORS.textMuted, marginBottom: 3 },
  infoCardValue:   { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  noteCard:        { flexDirection: 'row', gap: 10, backgroundColor: '#FFFBEB', marginHorizontal: 10, borderRadius: RADIUS.lg, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#FDE68A' },
  noteTitle:       { fontSize: 12, fontWeight: '700', color: '#92400E', marginBottom: 3 },
  noteText:        { fontSize: 12, color: '#92400E', lineHeight: 17 },
  lockedCard:      { backgroundColor: COLORS.white, marginHorizontal: 10, borderRadius: RADIUS.xl, padding: 16, marginBottom: 10, borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed' },
  lockedTop:       { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  lockedIconBox:   { width: 52, height: 52, backgroundColor: '#F3F4F6', borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  lockedTitle:     { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  lockedSubtitle:  { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17 },
  lockedFooter:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  unlockBtn:       { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: RADIUS.md, ...SHADOW.sm },
  unlockBtnText:   { color: '#fff', fontWeight: '700', fontSize: 14 },
  secureTag:       { flexDirection: 'row', alignItems: 'center', gap: 6 },
  secureText:      { fontSize: 12, fontWeight: '600', color: COLORS.text },
  secureSubText:   { fontSize: 10, color: COLORS.textMuted },
  unlockedCard:    { marginHorizontal: 10, borderRadius: RADIUS.xl, overflow: 'hidden', marginBottom: 10, borderWidth: 1, borderColor: '#BBF7D0' },
  unlockedHeader:  { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primary, padding: 12 },
  unlockedHeaderText:{ color: '#fff', fontWeight: '700', fontSize: 14 },
  contactCard:     { backgroundColor: COLORS.white, marginHorizontal: 10, marginTop: 10, borderRadius: RADIUS.xl, padding: 16, borderWidth: 2, borderColor: 'rgba(22,133,43,0.2)', ...SHADOW.sm },
  contactTop:      { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 12 },
  contactTopText:  { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  parentRow:       { flexDirection: 'row', alignItems: 'center', gap: 12 },
  parentAvatar:    { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  parentAvatarText:{ fontSize: 20, fontWeight: '800', color: COLORS.primary },
  parentName:      { fontSize: 16, fontWeight: '800', color: COLORS.text },
  parentSub:       { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  phoneBox:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F9FAFB', borderRadius: RADIUS.md, paddingHorizontal: 14, height: 44, marginTop: 12 },
  phoneText:       { fontSize: 15, fontWeight: '700', color: COLORS.text, letterSpacing: 0.3 },
  helpCard:        { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.white, marginHorizontal: 10, marginTop: 4, borderRadius: RADIUS.xl, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  helpIcon:        { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  helpTitle:       { fontSize: 14, fontWeight: '800', color: COLORS.text },
  helpSub:         { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  helpBtn:         { paddingHorizontal: 14, height: 36, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  helpBtnText:     { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  progressWrap:    { marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  progressTitle:   { fontSize: 12, fontWeight: '800', color: COLORS.textSecondary, marginBottom: 10 },
  progressRow:     { flexDirection: 'row', gap: 10 },
  progressBtn:     { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: RADIUS.md, borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.white },
  progressBtnDone: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryBg },
  progressLabel:   { fontSize: 12, fontWeight: '800', color: COLORS.text },
  progressSub:     { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
  contactActions:  { flexDirection: 'row', gap: 8, marginTop: 4 },
  contactAction:   { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44, borderRadius: RADIUS.md },
  contactActionText:{ color: '#fff', fontSize: 13, fontWeight: '700' },
  unlockedBody:    { backgroundColor: COLORS.primaryBg, padding: 12, gap: 10 },
  contactRow:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 12 },
  contactIconBox:  { width: 36, height: 36, backgroundColor: COLORS.primaryBg, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  contactLabel:    { fontSize: 10, color: COLORS.textMuted },
  contactValue:    { fontSize: 14, fontWeight: '700', color: COLORS.text },
  phoneValue:      { color: COLORS.primary, fontSize: 18 },
  confirmCard:     { backgroundColor: COLORS.white, marginHorizontal: 10, borderRadius: RADIUS.xl, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  confirmTitle:    { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  confirmDesc:     { fontSize: 13, color: COLORS.textSecondary, marginBottom: 12 },
  termsBox:        { backgroundColor: '#F9FAFB', borderRadius: RADIUS.md, padding: 10, marginBottom: 12, maxHeight: 80 },
  termsText:       { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17 },
  checkRow:        { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  checkbox:        { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  checkboxActive:  { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkLabel:      { fontSize: 12, color: COLORS.text, flex: 1, lineHeight: 17 },
  confirmBtns:     { flexDirection: 'row', gap: 10 },
  cancelBtn:       { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, height: 48, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText:   { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  payBtn:          { flex: 2, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 48, alignItems: 'center', justifyContent: 'center', ...SHADOW.sm },
  payBtnDisabled:  { opacity: 0.5 },
  payBtnText:      { color: '#fff', fontSize: 14, fontWeight: '700' },
  tipsCard:        { backgroundColor: COLORS.white, marginHorizontal: 10, borderRadius: RADIUS.xl, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  tipsHeader:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  tipsTitle:       { fontSize: 15, fontWeight: '700', color: COLORS.text },
  tipRow:          { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  tipText:         { fontSize: 13, color: COLORS.textSecondary, flex: 1, lineHeight: 18 },
  aboutCard:       { backgroundColor: COLORS.white, marginHorizontal: 10, borderRadius: RADIUS.xl, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  aboutRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  aboutRowBorder:  { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  aboutLabel:      { fontSize: 12, color: COLORS.textSecondary },
  aboutValue:      { fontSize: 12, fontWeight: '700', color: COLORS.text, maxWidth: '55%', textAlign: 'right' },
});
