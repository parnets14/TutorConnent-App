import React, { forwardRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ImageBackground } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../utils/colors';

// ── Text input with icon, focus ring, error text and password toggle ──
export const AuthInput = forwardRef(function AuthInput(
  { label, required, icon, error, hint, secure, style, onFocus, onBlur, ...rest }, ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden]   = useState(!!secure);
  return (
    <View style={[styles.group, style]}>
      {!!label && (
        <Text style={styles.label}>
          {label}{required ? <Text style={{ color: COLORS.error }}> *</Text> : null}
        </Text>
      )}
      <View style={[styles.inputRow, focused && styles.inputFocused, !!error && styles.inputError]}>
        {!!icon && <Ionicons name={icon} size={18} color={focused ? COLORS.primary : COLORS.textMuted} style={{ marginRight: 10 }} />}
        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={hidden}
          autoCapitalize={secure ? 'none' : rest.autoCapitalize}
          onFocus={e => { setFocused(true); onFocus && onFocus(e); }}
          onBlur={e => { setFocused(false); onBlur && onBlur(e); }}
          {...rest}
        />
        {secure && (
          <TouchableOpacity onPress={() => setHidden(h => !h)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error ? (
        <View style={styles.msgRow}>
          <Ionicons name="alert-circle" size={13} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
});

// ── Primary / secondary button ──
export function AuthButton({ title, icon, onPress, loading, variant = 'primary', style }) {
  const primary = variant === 'primary';
  return (
    <TouchableOpacity
      style={[styles.btn, primary ? styles.btnPrimary : styles.btnOutline, loading && { opacity: 0.7 }, style]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={primary ? '#fff' : COLORS.primary} />
      ) : (
        <View style={styles.btnInner}>
          {!!icon && <Ionicons name={icon} size={19} color={primary ? '#fff' : COLORS.textSecondary} />}
          <Text style={[styles.btnText, !primary && { color: COLORS.textSecondary }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── Inline banner for server errors ──
export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <View style={styles.banner}>
      <Ionicons name="alert-circle" size={18} color={COLORS.error} />
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  );
}

// ── Selectable chips (single or multi) ──
export function Chips({ label, required, options, value, onChange, multi, error }) {
  const isOn = o => (multi ? value.includes(o) : value === o);
  const toggle = o => {
    if (multi) onChange(value.includes(o) ? value.filter(x => x !== o) : [...value, o]);
    else onChange(value === o ? '' : o);
  };
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}{required ? <Text style={{ color: COLORS.error }}> *</Text> : null}</Text>
      <View style={styles.chipWrap}>
        {options.map(o => (
          <TouchableOpacity key={o} onPress={() => toggle(o)} activeOpacity={0.8}
            style={[styles.chip, isOn(o) && styles.chipOn]}>
            {isOn(o) && <Ionicons name="checkmark" size={13} color="#fff" />}
            <Text style={[styles.chipText, isOn(o) && { color: '#fff' }]}>{o}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {!!error && (
        <View style={styles.msgRow}>
          <Ionicons name="alert-circle" size={13} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

// ── Brand header used on auth screens ──
export function AuthHeader({ title, subtitle }) {
  return (
    <View style={styles.header}>
      <ImageBackground
        source={require('../assets/login-bg.jpg')}
        style={styles.banner}
        imageStyle={{ borderRadius: 20 }}
        resizeMode="contain"
      >
        <View style={styles.bannerRight}>
          <View style={styles.logoBox}><Ionicons name="school" size={26} color="#fff" /></View>
          <Text style={styles.brand}>Tutor<Text style={{ color: COLORS.primaryLight }}>Connect</Text></Text>
          <Text style={styles.tag}>Build a Brighter Tomorrow</Text>
        </View>
      </ImageBackground>
      <Text style={styles.headTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.headSub}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  group:        { marginBottom: 16 },
  label:        { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  inputRow:     { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, backgroundColor: '#FAFFFB', height: 52 },
  inputFocused: { borderColor: COLORS.primaryLight, backgroundColor: COLORS.white },
  inputError:   { borderColor: COLORS.error, backgroundColor: '#FFF8F8' },
  input:        { flex: 1, fontSize: 15, color: COLORS.text, paddingVertical: 0 },
  msgRow:       { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  errorText:    { fontSize: 12, color: COLORS.error },
  hintText:     { fontSize: 11, color: COLORS.textMuted, marginTop: 5 },

  btn:          { height: 52, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  btnPrimary:   { backgroundColor: COLORS.primary, ...SHADOW.md },
  btnOutline:   { borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white },
  btnInner:     { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText:      { color: '#fff', fontSize: 15, fontWeight: '700' },

  banner:       { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: RADIUS.md, padding: 12, marginBottom: 16 },
  bannerText:   { flex: 1, fontSize: 13, color: '#B91C1C' },

  chipWrap:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:         { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white },
  chipOn:       { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:     { fontSize: 12, fontWeight: '600', color: COLORS.text },

  header:       { alignItems: 'center', marginBottom: 22 },
  banner:       { width: '78%', aspectRatio: 1000 / 563, borderRadius: 20, overflow: 'hidden', justifyContent: 'center', ...SHADOW.sm },
  bannerRight:  { position: 'absolute', right: 8, width: '42%', alignItems: 'center' },
  tag:          { fontSize: 8, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  logoBox:      { width: 40, height: 40, borderRadius: 13, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 8, ...SHADOW.md },
  brand:        { fontSize: 15, fontWeight: '800', color: COLORS.text },
  headTitle:    { fontSize: 20, fontWeight: '800', color: COLORS.text, marginTop: 16 },
  headSub:      { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
});
