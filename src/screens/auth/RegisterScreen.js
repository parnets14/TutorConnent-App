import React, { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { setStoredAuth } from '../../store/authStore';
import { useAuth } from '../../store/AuthContext';
import { AuthInput, AuthButton, ErrorBanner, AuthHeader, Chips } from '../../components/AuthUI';
import api from '../../services/api';
import { useSite } from '../../services/site';

const SUBJECTS = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Social Science', 'Computer Science', 'Accountancy', 'Economics'];
const PHONE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SectionHead({ icon, title }) {
  return (
    <View style={styles.sectionHead}>
      <View style={styles.sectionIcon}><Ionicons name={icon} size={16} color={COLORS.primary} /></View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

// Simple strength meter: 0-4
function strength(p) {
  let s = 0;
  if (p.length >= 6) s++;
  if (p.length >= 10) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return s;
}

export default function RegisterScreen({ navigation, route }) {
  const redirect = route?.params?.redirect; // screen the guest wanted before being asked to login
  const { refreshAuth } = useAuth();
  const { site } = useSite();
  const tutorCount = site.stats?.[1]?.value || '2,000+';
  const phoneRef = useRef(null);
  const emailRef = useRef(null);
  const passRef  = useRef(null);
  const qualRef  = useRef(null);
  const expRef   = useRef(null);
  const areaRef  = useRef(null);

  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '',
    gender: '', qualifications: '', experience: '', teachingMode: '', area: '',
  });
  const [subjects, setSubjects] = useState([]);
  const [errors, setErrors]     = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]   = useState(false);

  const update = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!PHONE_RE.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (form.email && !EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!subjects.length) e.subjects = 'Select at least one subject';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = { ...form, name: form.name.trim(), email: form.email.trim(), subjects };
      const res = await api.post('/auth/tutor/register', payload);
      await setStoredAuth(res.data.token, res.data.tutor, 'tutor');
      await refreshAuth();
      navigation.reset(redirect
        ? { index: 1, routes: [{ name: 'MainTabs' }, redirect] }
        : { index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
        (err.request ? 'Cannot reach the server. Check your internet connection.' : 'Something went wrong. Try again.'),
      );
    } finally {
      setLoading(false);
    }
  };

  const st = strength(form.password);
  const stColor = ['#E5E7EB', COLORS.error, COLORS.warning, '#84CC16', COLORS.primaryLight][st];
  const stLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][st];

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AuthHeader title="Create your account" subtitle={`Join ${tutorCount} tutors finding students near them`} />

        <View style={styles.card}>
          <ErrorBanner message={serverError} />

          {/* ── Account ── */}
          <SectionHead icon="person-circle-outline" title="Account Details" />
          <AuthInput
            label="Full Name" required icon="person-outline" placeholder="Your full name"
            value={form.name} onChangeText={v => update('name', v)} error={errors.name}
            autoCapitalize="words" returnKeyType="next" blurOnSubmit={false}
            onSubmitEditing={() => phoneRef.current?.focus()}
          />
          <AuthInput
            ref={phoneRef} label="Phone Number" required icon="call-outline" placeholder="10-digit mobile number"
            keyboardType="number-pad" maxLength={10}
            value={form.phone} onChangeText={v => update('phone', v.replace(/\D/g, ''))} error={errors.phone}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => emailRef.current?.focus()}
          />
          <AuthInput
            ref={emailRef} label="Email" icon="mail-outline" placeholder="you@example.com (optional)"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            value={form.email} onChangeText={v => update('email', v)} error={errors.email}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => passRef.current?.focus()}
          />
          <AuthInput
            ref={passRef} label="Password" required icon="lock-closed-outline" placeholder="Min 6 characters" secure
            value={form.password} onChangeText={v => update('password', v)} error={errors.password}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => qualRef.current?.focus()}
            style={{ marginBottom: form.password ? 6 : 16 }}
          />
          {!!form.password && (
            <View style={styles.strengthWrap}>
              <View style={styles.strengthBars}>
                {[1, 2, 3, 4].map(i => (
                  <View key={i} style={[styles.strengthBar, { backgroundColor: i <= st ? stColor : '#E5E7EB' }]} />
                ))}
              </View>
              <Text style={[styles.strengthText, { color: stColor }]}>{stLabel}</Text>
            </View>
          )}

          {/* ── Teaching profile ── */}
          <View style={styles.sectionGap} />
          <SectionHead icon="school-outline" title="Teaching Profile" />
          <Chips label="Gender" options={['Male', 'Female', 'Other']} value={form.gender} onChange={v => update('gender', v)} />
          <AuthInput
            ref={qualRef} label="Qualifications" icon="ribbon-outline" placeholder="e.g. B.Tech, B.Ed"
            value={form.qualifications} onChangeText={v => update('qualifications', v)}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => expRef.current?.focus()}
          />
          <AuthInput
            ref={expRef} label="Experience" icon="briefcase-outline" placeholder="e.g. 3 years"
            value={form.experience} onChangeText={v => update('experience', v)}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => areaRef.current?.focus()}
          />
          <AuthInput
            ref={areaRef} label="Area / Location" icon="location-outline" placeholder="Where do you teach?"
            value={form.area} onChangeText={v => update('area', v)} returnKeyType="done"
          />
          <Chips label="Teaching Mode" options={['Home Visit', 'Online', 'Both']} value={form.teachingMode} onChange={v => update('teachingMode', v)} />
          <Chips
            label="Subjects You Teach" required multi options={SUBJECTS}
            value={subjects} error={errors.subjects}
            onChange={v => { setSubjects(v); setErrors(e => ({ ...e, subjects: undefined })); }}
          />

          <AuthButton title="Create Account" icon="person-add-outline" onPress={handleRegister} loading={loading} style={{ marginTop: 6 }} />
          <Text style={styles.terms}>By creating an account you agree to our Terms of Service and Privacy Policy.</Text>
        </View>

        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login', route?.params)}>
            <Text style={styles.loginLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  scroll:       { flexGrow: 1, padding: 20, paddingTop: 24, paddingBottom: 36 },
  card:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xxl, padding: 20, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  sectionHead:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  sectionIcon:  { width: 30, height: 30, borderRadius: 10, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  sectionGap:   { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 10, marginBottom: 18 },
  strengthWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  strengthBars: { flex: 1, flexDirection: 'row', gap: 4 },
  strengthBar:  { flex: 1, height: 4, borderRadius: 2 },
  strengthText: { fontSize: 12, fontWeight: '700', width: 48, textAlign: 'right' },
  terms:        { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginTop: 14, lineHeight: 16 },
  loginRow:     { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  loginText:    { fontSize: 14, color: COLORS.textSecondary },
  loginLink:    { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
});
