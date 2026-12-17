import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { getStoredAuth, setStoredAuth } from '../../store/authStore';
import { useAuth } from '../../store/AuthContext';
import { AuthInput, AuthButton, ErrorBanner, Chips } from '../../components/AuthUI';
import api from '../../services/api';

const SUBJECTS = ['Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Social Science', 'Computer Science', 'Accountancy', 'Economics'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EditProfileScreen({ navigation }) {
  const { user, refreshAuth } = useAuth();
  const emailRef = useRef(null);
  const qualRef  = useRef(null);
  const expRef   = useRef(null);
  const areaRef  = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    gender: user?.gender || '',
    qualifications: user?.qualifications || '',
    experience: user?.experience || '',
    teachingMode: user?.teachingMode || '',
    area: user?.area || '',
  });
  const [subjects, setSubjects] = useState(user?.subjects || []);
  const [errors, setErrors]     = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]   = useState(false);

  const update = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })); };

  const save = async () => {
    setServerError('');
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (form.email && !EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!subjects.length) e.subjects = 'Select at least one subject';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const body = { ...form, name: form.name.trim(), email: form.email.trim(), subjects };
      if (!body.email) delete body.email;
      const res = await api.put('/auth/tutor/me', body);
      const auth = await getStoredAuth();
      await setStoredAuth(auth.token, res.data.tutor, 'tutor');
      await refreshAuth();
      Alert.alert('Saved', 'Your profile has been updated.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not save your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <ErrorBanner message={serverError} />
          <AuthInput
            label="Full Name" required icon="person-outline" value={form.name} autoCapitalize="words"
            onChangeText={v => update('name', v)} error={errors.name}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => emailRef.current?.focus()}
          />
          <AuthInput
            label="Phone Number" icon="call-outline" value={user?.phone || ''} editable={false}
            hint="Phone number can't be changed"
          />
          <AuthInput
            ref={emailRef} label="Email" icon="mail-outline" placeholder="you@example.com"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            value={form.email} onChangeText={v => update('email', v)} error={errors.email}
            returnKeyType="next" blurOnSubmit={false} onSubmitEditing={() => qualRef.current?.focus()}
          />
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
            label="Subjects You Teach" required multi options={SUBJECTS} value={subjects} error={errors.subjects}
            onChange={v => { setSubjects(v); setErrors(e => ({ ...e, subjects: undefined })); }}
          />
          <AuthButton title="Save Changes" icon="checkmark-circle-outline" onPress={save} loading={loading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll:    { padding: 16, paddingBottom: 36 },
  card:      { backgroundColor: COLORS.white, borderRadius: RADIUS.xxl, padding: 20, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
});
