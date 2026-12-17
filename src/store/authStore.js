import AsyncStorage from '@react-native-async-storage/async-storage';

export const getStoredAuth = async () => {
  try {
    const token = await AsyncStorage.getItem('wt_token');
    const user  = JSON.parse(await AsyncStorage.getItem('wt_user') || 'null');
    const role  = await AsyncStorage.getItem('wt_role');
    return { token, user, role };
  } catch {
    return { token: null, user: null, role: null };
  }
};

export const setStoredAuth = async (token, user, role) => {
  await AsyncStorage.setItem('wt_token', token);
  await AsyncStorage.setItem('wt_user', JSON.stringify(user));
  await AsyncStorage.setItem('wt_role', role);
};

export const clearStoredAuth = async () => {
  await AsyncStorage.multiRemove(['wt_token', 'wt_user', 'wt_role']);
};

// The welcome screen is shown only the first time the app opens
export const getSeenWelcome = async () => {
  try { return (await AsyncStorage.getItem('wt_seen_welcome')) === '1'; } catch { return true; }
};
export const setSeenWelcome = async () => {
  try { await AsyncStorage.setItem('wt_seen_welcome', '1'); } catch {}
};
