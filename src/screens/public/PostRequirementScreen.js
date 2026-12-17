import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import api from '../../services/api';

const BOARDS    = ['CBSE','ICSE','State Board','IB','IGCSE','Other'];
const SUBJECTS  = ['Mathematics','Science','Physics','Chemistry','Biology','English','Hindi','Social Science','Computer Science','Accountancy','Economics'];
const PREFS     = ['Male','Female','Anyone'];

export default function PostRequirementScreen({ navigation }) {
  const [form, setForm] = useState({
    parentName: '', parentPhone: '', parentEmail: '',
    studentName: '', class: '', board: '', preferredTutor: '',
    area: '', pincode: '', budgetPerMonth: '', preferredTimings: '', comments: '',
  });
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleSub = s => setSelectedSubjects(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);

  const handleSubmit = async () => {
    if (!form.parentName || !form.parentPhone || !form.studentName || !form.class || !form.board || !form.preferredTutor || !form.area || !form.pincode || !form.budgetPerMonth) {
      Alert.alert('Missing Fields', 'Please fill all required fields.');
      return;
    }
    if (!selectedSubjects.length) {
      Alert.alert('Subjects Required', 'Please select at least one subject.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/enquiries/submit', { ...form, subjects: selectedSubjects, budgetPerMonth: Number(form.budgetPerMonth) });
      setSubmitted(true);
    } catch (err) {
      Alert.alert('Submission Failed', err.response?.data?.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <Ionicons name="checkmark-circle" size={72} color={COLORS.primary} style={{ marginBottom: 12 }} />
        <Text style={styles.successTitle}>Requirement Submitted!</Text>
        <Text style={styles.successDesc}>
          Your tutor requirement has been submitted successfully. Our team will review and publish it shortly. Tutors will contact you directly.
        </Text>
        <TouchableOpacity style={styles.successBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.successBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const Field = ({ label, placeholder, value, onChangeText, keyboardType, required }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}{required && ' *'}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: COLORS.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>Post a Tutor Requirement</Text>
          <Text style={styles.headerSubtitle}>Fill in the details below. Your contact info stays private.</Text>
        </View>

        {/* Parent Info */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Ionicons name="call-outline" size={18} color={COLORS.primary} /><Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Your Contact Details</Text></View>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Your Name" placeholder="Full name" required value={form.parentName} onChangeText={v => update('parentName', v)} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Phone" placeholder="10-digit" required keyboardType="phone-pad" value={form.parentPhone} onChangeText={v => update('parentPhone', v)} />
            </View>
          </View>
          <Field label="Email" placeholder="Optional" keyboardType="email-address" value={form.parentEmail} onChangeText={v => update('parentEmail', v)} />
        </View>

        {/* Student Info */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Ionicons name="school-outline" size={18} color={COLORS.primary} /><Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Student Details</Text></View>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Student Name" placeholder="Student's name" required value={form.studentName} onChangeText={v => update('studentName', v)} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Class / Grade" placeholder="e.g. 8th" required value={form.class} onChangeText={v => update('class', v)} />
            </View>
          </View>

          {/* Board */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Board *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {BOARDS.map(b => (
                  <TouchableOpacity key={b} onPress={() => update('board', b)}
                    style={[styles.chip, form.board === b && styles.chipActive]}>
                    <Text style={[styles.chipText, form.board === b && styles.chipTextActive]}>{b}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Preference */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Preferred Tutor *</Text>
            <View style={styles.chipRow}>
              {PREFS.map(p => (
                <TouchableOpacity key={p} onPress={() => update('preferredTutor', p)}
                  style={[styles.chip, form.preferredTutor === p && styles.chipActive]}>
                  <Text style={[styles.chipText, form.preferredTutor === p && styles.chipTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Subjects */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Subjects *</Text>
            <View style={styles.chipWrap}>
              {SUBJECTS.map(s => (
                <TouchableOpacity key={s} onPress={() => toggleSub(s)}
                  style={[styles.chip, selectedSubjects.includes(s) && styles.chipActive]}>
                  <Text style={[styles.chipText, selectedSubjects.includes(s) && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Location & Budget */}
        <View style={styles.sectionCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Ionicons name="location-outline" size={18} color={COLORS.primary} /><Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Location & Budget</Text></View>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Area / Locality" placeholder="e.g. Whitefield" required value={form.area} onChangeText={v => update('area', v)} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Pincode" placeholder="6-digit" required keyboardType="numeric" value={form.pincode} onChangeText={v => update('pincode', v)} />
            </View>
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Field label="Budget / Month (₹)" placeholder="e.g. 5000" required keyboardType="numeric" value={form.budgetPerMonth} onChangeText={v => update('budgetPerMonth', v)} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Preferred Timings" placeholder="e.g. 5–7 PM" value={form.preferredTimings} onChangeText={v => update('preferredTimings', v)} />
            </View>
          </View>
          <Field label="Additional Comments" placeholder="Any special requirements..." value={form.comments} onChangeText={v => update('comments', v)} />
        </View>

        <TouchableOpacity style={[styles.submitBtn, loading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Submit Requirement</Text>}
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Ionicons name="lock-closed-outline" size={13} color={COLORS.textSecondary} /><Text style={styles.privacyNote}>Your phone number will never be shown publicly.</Text></View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll:          { padding: 16, paddingTop: 10 },
  headerCard:      { backgroundColor: COLORS.primaryBg, borderRadius: RADIUS.xl, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#BBF7D0' },
  headerTitle:     { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  headerSubtitle:  { fontSize: 12, color: COLORS.primary, marginTop: 4, opacity: 0.8 },
  sectionCard:     { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  sectionTitle:    { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  row:             { flexDirection: 'row' },
  fieldGroup:      { marginBottom: 12 },
  label:           { fontSize: 12, fontWeight: '600', color: COLORS.text, marginBottom: 5 },
  input:           { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, height: 42, fontSize: 13, color: COLORS.text, backgroundColor: COLORS.white },
  chipRow:         { flexDirection: 'row', gap: 8 },
  chipWrap:        { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:            { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white },
  chipActive:      { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:        { fontSize: 12, fontWeight: '500', color: COLORS.text },
  chipTextActive:  { color: '#fff' },
  submitBtn:       { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, height: 52, alignItems: 'center', justifyContent: 'center', ...SHADOW.md },
  submitBtnDisabled:{ opacity: 0.6 },
  submitBtnText:   { color: '#fff', fontSize: 15, fontWeight: '700' },
  privacyNote:     { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 12 },
  successContainer:{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background, padding: 32 },
  successIcon:     { fontSize: 64, marginBottom: 16 },
  successTitle:    { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  successDesc:     { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 21, marginBottom: 24 },
  successBtn:      { backgroundColor: COLORS.primary, paddingHorizontal: 32, paddingVertical: 14, borderRadius: RADIUS.md, ...SHADOW.sm },
  successBtnText:  { color: '#fff', fontWeight: '700', fontSize: 15 },
});
