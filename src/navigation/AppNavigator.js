import React, { useEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LoginScreen           from '../screens/auth/LoginScreen';
import RegisterScreen        from '../screens/auth/RegisterScreen';
import HomeScreen            from '../screens/tutor/HomeScreen';
import ListingsScreen        from '../screens/tutor/ListingsScreen';
import ListingDetailScreen   from '../screens/tutor/ListingDetailScreen';
import MyContactsScreen      from '../screens/tutor/MyContactsScreen';
import ProfileScreen         from '../screens/tutor/ProfileScreen';
import EditProfileScreen     from '../screens/tutor/EditProfileScreen';
import PostRequirementScreen from '../screens/public/PostRequirementScreen';
import GuestProfileScreen    from '../screens/auth/GuestProfileScreen';
import { getStoredAuth, getSeenWelcome } from '../store/authStore';
import SplashScreen  from '../screens/SplashScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import { COLORS } from '../utils/colors';
import { AuthContext, useAuth } from '../store/AuthContext';

export { AuthContext, useAuth };
const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();
// ── Auth Context — shared across the app ──────────────────────────────────────
const headerOptions = {
  headerStyle:      { backgroundColor: COLORS.white },
  headerTintColor:  COLORS.primary,
  headerTitleStyle: { fontWeight: '700', color: COLORS.text, fontSize: 16 },
};
// ── Tab bar — works for both guest and logged-in ───────────────────────────────
function MainTabs({ isGuest }) {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor:  COLORS.border,
          borderTopWidth:  1,
          height:          58 + bottom,
          paddingBottom:   bottom,
          paddingTop:      8,
          elevation:       12,
          shadowColor:     '#16852B',
          shadowOpacity:   0.08,
          shadowRadius:    10,
          shadowOffset:    { width: 0, height: -3 },
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 2 },
        tabBarIcon: ({ color, size, focused }) => {
          const s = focused ? size : size - 2;
          if (route.name === 'Home')
            return <Ionicons name={focused ? 'home' : 'home-outline'} size={s} color={color} />;
          if (route.name === 'Listings')
            return <MaterialIcons name="list-alt" size={s} color={color} />;
          if (route.name === 'MyContacts')
            return <MaterialIcons name="contact-phone" size={s} color={color} />;
          if (route.name === 'Profile')
            return <Ionicons name={focused ? 'person' : 'person-outline'} size={s} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home"       component={HomeScreen}    options={{ title: 'Home' }} />
      <Tab.Screen name="Listings"   component={ListingsScreen} options={{ title: 'Browse' }} />
      <Tab.Screen
        name="MyContacts"
        component={isGuest ? GuestProfileScreen : MyContactsScreen}
        options={{ title: 'Contacts' }}
        initialParams={{ guestAction: 'contacts' }}
      />
      <Tab.Screen
        name="Profile"
        component={isGuest ? GuestProfileScreen : ProfileScreen}
        options={{ title: 'Profile' }}
        initialParams={{ guestAction: 'profile' }}
      />
    </Tab.Navigator>
  );
}
// ── Auth Stack ─────────────────────────────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login"    component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}
// ── Root stack — includes tabs + all detail screens ───────────────────────────
function RootNavigator({ isGuest, isLoggedIn, initialRouteName }) {
  return (
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
      {/* First-launch welcome (Login / Register / Continue as guest) */}
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      {/* Main tabs — accessible to both guest and logged-in */}
      <Stack.Screen name="MainTabs">
        {() => <MainTabs isGuest={isGuest} />}
      </Stack.Screen>

      {/* Detail screens — guest can view, but payment requires login */}
      <Stack.Screen
        name="ListingDetail"
        component={ListingDetailScreen}
        options={{ ...headerOptions, headerShown: true, headerTitle: 'Listing Details' }}
      />
      <Stack.Screen
        name="PostRequirement"
        component={PostRequirementScreen}
        options={{ ...headerOptions, headerShown: true, headerTitle: 'Post a Requirement' }}
      />

      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ ...headerOptions, headerShown: true, headerTitle: 'Edit Profile' }}
      />
      {/* Auth screens — accessible from anywhere */}
      <Stack.Screen name="Login"    component={LoginScreen}    options={{ ...headerOptions, headerShown: true, headerTitle: 'Login' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ ...headerOptions, headerShown: true, headerTitle: 'Register' }} />
    </Stack.Navigator>
  );
}
// ── App Navigator ──────────────────────────────────────────────────────────────
export default function AppNavigator() {
  const [authState, setAuthState] = useState({ isLoggedIn: false, isGuest: true, user: null });
  const [loading, setLoading]     = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const [seenWelcome, setSeen]     = useState(true);

  const refreshAuth = useCallback(async () => {
    const { token, role, user } = await getStoredAuth();
    if (token && role === 'tutor') {
      setAuthState({ isLoggedIn: true, isGuest: false, user });
    } else {
      setAuthState({ isLoggedIn: false, isGuest: true, user: null });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshAuth();
    getSeenWelcome().then(setSeen);
    const t = setTimeout(() => setSplashDone(true), 1800); // keep the splash visible for a moment
    return () => clearTimeout(t);
  }, [refreshAuth]);

  if (loading || !splashDone) {
    return <SplashScreen />;
  }

  return (
    <AuthContext.Provider value={{ ...authState, refreshAuth }}>
      <NavigationContainer>
        <RootNavigator
          isGuest={authState.isGuest}
          isLoggedIn={authState.isLoggedIn}
          initialRouteName={authState.isLoggedIn || seenWelcome ? 'MainTabs' : 'Welcome'}
        />
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
