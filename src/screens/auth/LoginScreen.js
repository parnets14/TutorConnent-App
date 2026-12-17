import React, { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert, StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { setStoredAuth } from '../../store/authStore';
import { useAuth } from '../../store/AuthContext';
import { AuthInput, AuthButton, ErrorBanner, AuthHeader } from '../../components/AuthUI';
import api from '../../services/api';
import { useSite } from '../../services/site';

const PHONE_RE = /^[6-9]\d{9}$/;

export default function LoginScreen({ navigation, route }) {
  const redirect = route?.params?.redirect; // screen the guest wanted before being asked to login
  const { refreshAuth } = useAuth();
  const { site } = useSite();
  const tutorCount = site.stats?.[1]?.value || '2,000+';
  const passRef = useRef(null);

  const [phone, setPhone]       = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors]     = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]   = useState(false);

  const validate = () => {
    const e = {};
    if (!phone) e.phone = 'Enter your phone number';
    else if (!PHONE_RE.test(phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (!password) e.password = 'Enter your password';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post('/auth/tutor/login', { phone, password });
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

  const goGuest = () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthHeader title="Welcome back" subtitle={redirect ? 'Please login to view the requirement details' : 'Login to browse requirements and unlock parent contacts'} />

        <View style={styles.card}>
          <ErrorBanner message={serverError} />

          <AuthInput
            label="Phone Number"
            icon="call-outline"
            placeholder="10-digit mobile number"
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={v => { setPhone(v.replace(/\D/g, '')); setErrors(e => ({ ...e, phone: undefined })); }}
            error={errors.phone}
            returnKeyType="next"
            onSubmitEditing={() => passRef.current?.focus()}
            blurOnSubmit={false}
            textContentType="telephoneNumber"
            autoComplete="tel"
          />

          <AuthInput
            ref={passRef}
            label="Password"
            icon="lock-closed-outline"
            placeholder="Enter your password"
            secure
            value={password}
            onChangeText={v => { setPassword(v); setErrors(e => ({ ...e, password: undefined })); }}
            error={errors.password}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            textContentType="password"
            autoComplete="password"
          />

          <TouchableOpacity
            style={styles.forgotRow}
            onPress={() => Alert.alert('Forgot password?', 'Please contact support@tutorconnect.in from your registered email and we will help you reset it.')}
          >
            <Text style={styles.forgot}>Forgot password?</Text>
          </TouchableOpacity>

          <AuthButton title="Login" icon="log-in-outline" onPress={handleLogin} loading={loading} />

          <View style={styles.divider}>
            <View style={styles.line} /><Text style={styles.or}>or</Text><View style={styles.line} />
          </View>

          <AuthButton title="Continue as Guest" icon="eye-outline" variant="outline" onPress={goGuest} />
        </View>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>New tutor? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register', route?.params)}>
            <Text style={styles.registerLink}>Create an account</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.badges}>
          {[
            { icon: 'shield-checkmark-outline', text: 'Secure Login' },
            { icon: 'people-outline',           text: `${tutorCount} Tutors` },
            { icon: 'flash-outline',            text: 'Instant Access' },
          ].map(b => (
            <View key={b.text} style={styles.badge}>
              <Ionicons name={b.icon} size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>{b.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  scroll:       { flexGrow: 1, padding: 20, paddingTop: 24, paddingBottom: 32 },
  card:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xxl, padding: 20, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  forgotRow:    { alignSelf: 'flex-end', marginTop: -6, marginBottom: 18, paddingVertical: 4 },
  forgot:       { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  divider:      { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 },
  line:         { flex: 1, height: 1, backgroundColor: COLORS.border },
  or:           { fontSize: 12, color: COLORS.textMuted },
  registerRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
  registerText: { fontSize: 14, color: COLORS.textSecondary },
  registerLink: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  badges:       { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 16, marginTop: 22 },
  badge:        { flexDirection: 'row', alignItems: 'center', gap: 5 },
  badgeText:    { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
});
