import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  ActivityIndicator, RefreshControl, StatusBar, Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import { getStoredAuth } from '../../store/authStore';
import api from '../../services/api';
import { useSite } from '../../services/site';
import { useAuth } from '../../store/AuthContext';

const GREEN = COLORS.primaryLight;

const BOARDS = [
  { label: 'CBSE',        icon: 'ribbon-outline' },
  { label: 'ICSE',        icon: 'library-outline' },
  { label: 'State Board', icon: 'business-outline' },
  { label: 'IB',          icon: 'globe-outline' },
  { label: 'IGCSE',       icon: 'earth-outline' },
];

const STEPS = [
  { icon: 'clipboard-outline',     title: 'Post',    desc: 'Parents post a requirement' },
  { icon: 'shield-checkmark-outline', title: 'Review', desc: 'We verify and approve it' },
  { icon: 'search-outline',        title: 'Browse',  desc: 'Tutors find requirements' },
  { icon: 'card-outline',          title: 'Unlock',  desc: 'Pay a small fee for contact' },
  { icon: 'call-outline',          title: 'Connect', desc: 'Call and start teaching' },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function SectionHeader({ title, action, onPress }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {!!action && (
        <TouchableOpacity onPress={onPress} style={styles.seeAll} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.seeAllText}>{action}</Text>
          <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const [user, setUser]             = useState(null);
  const { site, hero, refresh: refreshSite } = useSite();
  const [listings, setListings]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch]         = useState('');
  const { isLoggedIn } = useAuth();
  const openListing = (id) => isLoggedIn
    ? navigation.navigate('ListingDetail', { id })
    : navigation.navigate('Login', { redirect: { name: 'ListingDetail', params: { id } } });

  const loadData = useCallback(async () => {
    try {
      const auth = await getStoredAuth();
      setUser(auth.token ? auth.user : null);
    } catch {}
    try {
      const res = await api.get('/enquiries?limit=6');
      setListings(res.data.enquiries || []);
    } catch (err) {
      console.log('HomeScreen error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    return navigation.addListener('focus', () => {
      getStoredAuth().then(a => setUser(a.token ? a.user : null)).catch(() => {});
    });
  }, [loadData, navigation]);

  const goListings = (params) => navigation.navigate('Listings', params);
  const submitSearch = () => { goListings({ search: search.trim() }); setSearch(''); };

  const actions = [
    { icon: 'search',         label: 'Browse',   onPress: () => goListings() },
    { icon: 'document-text',  label: 'Post Need', onPress: () => navigation.navigate('PostRequirement') },
    { icon: 'people',         label: 'Contacts', onPress: () => navigation.navigate('MyContacts') },
    { icon: user ? 'person' : 'log-in', label: user ? 'Profile' : 'Login', onPress: () => navigation.navigate(user ? 'Profile' : 'Login') },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); refreshSite(); loadData(); }} tintColor="#fff" colors={[COLORS.primary]} />}
      >
        {/* ── Header ─────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.blobA} />
          <View style={styles.blobB} />
          <View style={styles.headerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.hello}>{greeting()}{user ? ',' : ''}</Text>
              <Text style={styles.userName} numberOfLines={1}>
                {user ? user.name?.split(' ')[0] : 'Welcome to TutorConnect'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.avatar}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(user ? 'Profile' : 'Login')}
            >
              {user ? (
                <Text style={styles.avatarText}>{user.name?.charAt(0)?.toUpperCase() || 'T'}</Text>
              ) : (
                <Ionicons name="person-outline" size={22} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by pincode"
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
              keyboardType="number-pad"
              maxLength={6}
              onSubmitEditing={submitSearch}
            />
            {!!search && (
              <TouchableOpacity onPress={submitSearch} style={styles.goBtn}>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ── Quick actions ──────────────────────────────────────── */}
        <View style={styles.actions}>
          {actions.map(a => (
            <TouchableOpacity key={a.label} style={styles.action} onPress={a.onPress} activeOpacity={0.8}>
              <View style={styles.actionIcon}><Ionicons name={a.icon} size={22} color={COLORS.primary} /></View>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Hero card ──────────────────────────────────────────── */}
        <View style={styles.hero}>
          <Image source={require('../../assets/hero-image.jpg')} style={styles.heroImg} resizeMode="contain" />
          <View style={styles.heroBody}>
            <View style={styles.bannerBadge}>
              <Ionicons name="flash" size={12} color="#EAB308" />
              <Text style={styles.bannerBadgeText}>Trusted by {site.stats?.[0]?.value || '5,000+'} families</Text>
            </View>
            <Text style={styles.heroTitle} numberOfLines={3}>{hero.heading}</Text>
            <Text style={styles.heroSub} numberOfLines={3}>{hero.subtext}</Text>
            <View style={styles.heroBtns}>
              <TouchableOpacity style={styles.heroBtn} activeOpacity={0.85} onPress={() => navigation.navigate('PostRequirement')}>
                <Ionicons name="document-text-outline" size={16} color="#fff" />
                <Text style={styles.heroBtnText}>Post Requirement</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.heroBtnOutline} activeOpacity={0.85} onPress={() => goListings()}>
                <Text style={styles.heroBtnOutlineText}>Find Tutors</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── Boards ─────────────────────────────────────────────── */}
        <SectionHeader title="Browse by Board" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
          {BOARDS.map(b => (
            <TouchableOpacity key={b.label} style={styles.boardChip} activeOpacity={0.8} onPress={() => goListings({ board: b.label })}>
              <Ionicons name={b.icon} size={16} color={COLORS.primary} />
              <Text style={styles.boardText}>{b.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Latest requirements ────────────────────────────────── */}
        <SectionHeader title="Latest Requirements" action="See all" onPress={() => goListings()} />
        <View style={styles.listWrap}>
          {loading ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 24 }} />
          ) : listings.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="book-outline" size={40} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No requirements yet. Pull down to refresh.</Text>
            </View>
          ) : (
            listings.map(item => (
              <TouchableOpacity
                key={item._id}
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => openListing(item._id)}
              >
                <View style={styles.cardIcon}>
                  <Ionicons name="school" size={22} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle} numberOfLines={1}>Class {item.class} · {item.board}</Text>
                  <Text style={styles.cardSub} numberOfLines={1}>{item.subjects?.join(', ')}</Text>
                  <View style={styles.cardMeta}>
                    <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
                    <Text style={styles.metaText} numberOfLines={1}>{item.area}</Text>
                  </View>
                </View>
                <View style={styles.cardRight}>
                  <Text style={styles.price}>₹{item.budgetPerMonth?.toLocaleString()}</Text>
                  <Text style={styles.perMonth}>per month</Text>
                  <Ionicons
                    name={item.hasAccess ? 'lock-open' : 'lock-closed'}
                    size={14}
                    color={item.hasAccess ? COLORS.primary : COLORS.textMuted}
                    style={{ marginTop: 6 }}
                  />
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* ── How it works ───────────────────────────────────────── */}
        <SectionHeader title="How It Works" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.stepIcon}>
                <Ionicons name={s.icon} size={22} color={COLORS.primary} />
                <View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View>
              </View>
              <Text style={styles.stepTitle}>{s.title}</Text>
              <Text style={styles.stepDesc}>{s.desc}</Text>
            </View>
          ))}
        </ScrollView>

{/* ── Mission ────────────────────────────────────────────── */}
        <View style={styles.mission}>
          <Image source={require('../../assets/mission-image.jpg')} style={styles.missionImg} resizeMode="contain" />
          <View style={styles.missionBody}>
            <Text style={styles.missionTag}>ABOUT US</Text>
            <Text style={styles.missionTitle}>{site.about?.title}</Text>
            <Text style={styles.missionText}>{site.about?.text}</Text>
          </View>
        </View>

        {/* ── Stats strip ────────────────────────────────────────── */}
        <View style={styles.stats}>
          {(site.stats || []).map((s, i, arr) => (
            <View key={`${s.label}${i}`} style={[styles.stat, i < arr.length - 1 && styles.statBorder]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Testimonials (from Site Content) ───────────────────── */}
        {(site.testimonials || []).length > 0 && (
          <>
            <SectionHeader title="What Parents Say" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
              {site.testimonials.map((t, i) => (
                <View key={i} style={styles.testi}>
                  <Ionicons name="chatbox-ellipses" size={20} color={GREEN} />
                  <Text style={styles.testiQuote} numberOfLines={6}>{t.quote}</Text>
                  <Text style={styles.testiBy}>Parent of <Text style={{ color: COLORS.primary, fontWeight: '700' }}>{t.child}</Text></Text>
                  <View style={{ flexDirection: 'row', gap: 2, marginTop: 6 }}>
                    {Array.from({ length: t.rating || 5 }).map((_, k) => <Ionicons key={k} name="star" size={14} color="#FACC15" />)}
                  </View>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {/* ── Tutor CTA (guests only) ────────────────────────────── */}
        {!user && (
          <TouchableOpacity style={styles.tutorCta} activeOpacity={0.9} onPress={() => navigation.navigate('Register')}>
            <View style={styles.tutorIcon}><Ionicons name="school" size={22} color="#fff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tutorTitle}>Are you a tutor?</Text>
              <Text style={styles.tutorSub}>Register free and find students near you.</Text>
            </View>
            <Ionicons name="arrow-forward-circle" size={30} color={GREEN} />
          </TouchableOpacity>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Header
  header:      { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingTop: 52, paddingBottom: 54, overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  blobA:       { position: 'absolute', top: -60, right: -50, width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(255,255,255,0.08)' },
  blobB:       { position: 'absolute', bottom: -50, left: -40, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.06)' },
  headerTop:   { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  hello:       { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  userName:    { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 2 },
  avatar:      { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  avatarText:  { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  searchBar:   { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: RADIUS.lg, paddingLeft: 14, paddingRight: 8, height: 50, ...SHADOW.md },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  goBtn:       { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },

  // Quick actions
  actions:     { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff', marginHorizontal: 16, marginTop: -26, paddingVertical: 14, paddingHorizontal: 10, borderRadius: RADIUS.xl, ...SHADOW.md },
  action:      { flex: 1, alignItems: 'center' },
  actionIcon:  { width: 50, height: 50, borderRadius: 16, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: COLORS.text },

  // Banner
  banner:      { backgroundColor: '#020617', marginHorizontal: 16, marginTop: 18, borderRadius: RADIUS.xl, padding: 18, overflow: 'hidden' },
  bannerCircle:{ position: 'absolute', right: -40, top: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(57,211,83,0.15)' },
  bannerBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full, marginBottom: 10 },
  bannerBadgeText: { color: '#16A34A', fontSize: 11, fontWeight: '600' },
  bannerTitle: { color: '#fff', fontSize: 19, fontWeight: '800', lineHeight: 26 },
  bannerSub:   { color: '#9CA3AF', fontSize: 12, lineHeight: 18, marginTop: 6 },
  bannerBtn:   { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: GREEN, paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.md, marginTop: 14 },
  bannerBtnText:{ color: '#020617', fontSize: 13, fontWeight: '800' },

  // Hero card
  hero:        { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 18, borderRadius: RADIUS.xl, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md },
  heroImg:     { width: '100%', height: 170, backgroundColor: '#fff' },
  heroBody:    { padding: 16 },
  heroTitle:   { fontSize: 19, fontWeight: '800', color: COLORS.text, lineHeight: 26 },
  heroSub:     { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 19, marginTop: 6 },
  heroBtns:    { flexDirection: 'row', gap: 10, marginTop: 14 },
  heroBtn:     { flex: 1.3, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44, borderRadius: RADIUS.md, backgroundColor: COLORS.primary },
  heroBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  heroBtnOutline: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 44, borderRadius: RADIUS.md, borderWidth: 2, borderColor: GREEN },
  heroBtnOutlineText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },

  // Mission
  mission:     { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 24, borderRadius: RADIUS.xl, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  missionImg:  { width: '100%', height: 150, backgroundColor: '#fff' },
  missionBody: { padding: 16 },
  missionTag:  { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, color: GREEN, marginBottom: 6 },
  missionTitle:{ fontSize: 18, fontWeight: '800', color: COLORS.text, lineHeight: 25 },
  missionText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginTop: 8 },

  // Sections
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  sectionTitle:{ fontSize: 17, fontWeight: '800', color: COLORS.text },
  seeAll:      { flexDirection: 'row', alignItems: 'center' },
  seeAllText:  { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  hList:       { paddingHorizontal: 16, gap: 10 },

  // Boards
  boardChip:   { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', paddingHorizontal: 14, height: 42, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  boardText:   { fontSize: 13, fontWeight: '700', color: COLORS.text },

  // Listings
  listWrap:    { paddingHorizontal: 16 },
  card:        { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  cardIcon:    { width: 48, height: 48, borderRadius: 15, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  cardTitle:   { fontSize: 15, fontWeight: '800', color: COLORS.text },
  cardSub:     { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  cardMeta:    { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  metaText:    { fontSize: 11, color: COLORS.textMuted, flexShrink: 1 },
  cardRight:   { alignItems: 'flex-end' },
  price:       { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  perMonth:    { fontSize: 10, color: COLORS.textMuted },
  empty:       { alignItems: 'center', paddingVertical: 28, gap: 8 },
  emptyText:   { color: COLORS.textSecondary, fontSize: 13 },

  // Steps
  step:        { width: 128, backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  stepIcon:    { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  stepNum:     { position: 'absolute', top: -5, right: -5, width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  stepTitle:   { fontSize: 14, fontWeight: '800', color: COLORS.text },
  stepDesc:    { fontSize: 11, color: COLORS.textSecondary, marginTop: 3, lineHeight: 16 },

  // Testimonials
  testi:       { width: 260, backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  testiQuote:  { fontSize: 12.5, lineHeight: 19, color: '#4B5563', marginVertical: 8 },
  testiBy:     { fontSize: 12, color: COLORS.textSecondary },

  // Stats
  stats:       { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 24, paddingVertical: 16, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.border },
  stat:        { flex: 1, alignItems: 'center' },
  statBorder:  { borderRightWidth: 1, borderRightColor: COLORS.borderLight },
  statValue:   { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  statLabel:   { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },

  // Tutor CTA
  tutorCta:    { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#020617', marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: RADIUS.xl },
  tutorIcon:   { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(57,211,83,0.2)', alignItems: 'center', justifyContent: 'center' },
  tutorTitle:  { color: '#fff', fontSize: 15, fontWeight: '800' },
  tutorSub:    { color: '#9CA3AF', fontSize: 12, marginTop: 2 },
});
