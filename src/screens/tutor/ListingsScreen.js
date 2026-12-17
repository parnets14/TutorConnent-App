import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, TextInput, RefreshControl, Image, StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOW } from '../../utils/colors';
import api from '../../services/api';
import { useAuth } from '../../store/AuthContext';

const BOARDS = ['All', 'CBSE', 'ICSE', 'State Board', 'IB', 'IGCSE', 'Other'];
const PAGE_SIZE = 10;

const isNew = d => Date.now() - new Date(d).getTime() < 2 * 24 * 60 * 60 * 1000;
const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function ListingCard({ item, onPress }) {
  const subjects = item.subjects || [];
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      <View style={styles.cardTop}>
        <View style={styles.classBox}>
          <Text style={styles.classLabel}>CLASS</Text>
          <Text style={styles.classNum}>{item.class}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.board}</Text>
            {isNew(item.createdAt) && <View style={styles.newTag}><Text style={styles.newText}>NEW</Text></View>}
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={13} color={COLORS.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>{item.area}, {item.pincode}</Text>
          </View>
          <Text style={styles.posted}>Posted {fmtDate(item.createdAt)}</Text>
        </View>
        <View style={styles.priceBox}>
          <Text style={styles.price}>₹{item.budgetPerMonth?.toLocaleString()}</Text>
          <Text style={styles.perMonth}>per month</Text>
        </View>
      </View>

      <View style={styles.chips}>
        {subjects.slice(0, 3).map(s => (
          <View key={s} style={styles.chip}><Text style={styles.chipText}>{s}</Text></View>
        ))}
        {subjects.length > 3 && (
          <View style={[styles.chip, styles.chipMore]}><Text style={[styles.chipText, { color: COLORS.textSecondary }]}>+{subjects.length - 3}</Text></View>
        )}
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="person-outline" size={14} color={COLORS.primary} />
          <Text style={styles.infoText}>{item.preferredTutor || 'Anyone'} preferred</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.primary} />
          <Text style={styles.infoText} numberOfLines={1}>{item.preferredTimings || 'Flexible'}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={[styles.status, item.hasAccess && styles.statusOn]}>
          <Ionicons
            name={item.hasAccess ? 'lock-open' : 'lock-closed'}
            size={13}
            color={item.hasAccess ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.statusText, item.hasAccess && { color: COLORS.primary }]}>
            {item.hasAccess ? 'Contact unlocked' : `Unlock for ₹${Math.round((item.accessFee || 10000) / 100)}`}
          </Text>
        </View>
        <View style={styles.viewBtn}>
          <Text style={styles.viewBtnText}>View</Text>
          <Ionicons name="arrow-forward" size={14} color="#fff" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ListingsScreen({ navigation, route }) {
  const { isLoggedIn } = useAuth();
  const openListing = (id) => isLoggedIn
    ? navigation.navigate('ListingDetail', { id })
    : navigation.navigate('Login', { redirect: { name: 'ListingDetail', params: { id } } });
  const [listings, setListings]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState('');
  const [board, setBoard]           = useState('All');
  const [input, setInput]           = useState('');   // what the user types
  const [search, setSearch]         = useState('');   // debounced value sent to the API
  const [page, setPage]             = useState(1);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const reqId = useRef(0);

  // Filters passed from the Home screen (board chip or search box)
  useEffect(() => {
    const p = route?.params;
    if (!p) return;
    if (p.board) setBoard(p.board);
    if (p.search !== undefined) { setInput(p.search); setSearch(p.search); }
    navigation.setParams({ board: undefined, search: undefined });
  }, [route?.params?.board, route?.params?.search]);

  // Debounce typing so we don't call the API on every key press
  useEffect(() => {
    const t = setTimeout(() => setSearch(input.trim()), 400);
    return () => clearTimeout(t);
  }, [input]);

  const fetchPage = useCallback(async (p, mode) => {
    const id = ++reqId.current;
    try {
      setError('');
      const params = { page: p, limit: PAGE_SIZE };
      if (board !== 'All') params.board = board;
      if (search) params.pincode = search;
      const res = await api.get('/enquiries', { params });
      if (id !== reqId.current) return; // a newer request replaced this one
      const rows = res.data.enquiries || [];
      setListings(prev => (p === 1 ? rows : [...prev, ...rows]));
      setPage(p);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      if (id !== reqId.current) return;
      setError(err.response?.data?.message || 'Could not load requirements. Check your connection.');
    } finally {
      if (id === reqId.current) { setLoading(false); setLoadingMore(false); setRefreshing(false); }
    }
  }, [board, search]);

  useEffect(() => { setLoading(true); fetchPage(1); }, [fetchPage]);

  const loadMore = () => {
    if (loading || loadingMore || refreshing || page >= totalPages) return;
    setLoadingMore(true);
    fetchPage(page + 1);
  };

  const clearFilters = () => { setBoard('All'); setInput(''); setSearch(''); };
  const hasFilters = board !== 'All' || !!search;

  const Header = (
    <View>
      <View style={styles.banner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTag}>STUDENT REQUIREMENTS</Text>
          <Text style={styles.bannerTitle}>Find Student <Text style={{ color: COLORS.primaryLight }}>Requirements</Text></Text>
          <Text style={styles.bannerSub}>Verified requirements from parents in your area.</Text>
        </View>
        <Image source={require('../../assets/listings-banner.jpg')} style={styles.bannerImg} resizeMode="contain" />
      </View>
      <View style={styles.resultsBar}>
        <Text style={styles.resultsText}>
          <Text style={styles.resultsNum}>{total}</Text> {total === 1 ? 'requirement' : 'requirements'}
          {board !== 'All' ? ` in ${board}` : ''}{search ? ` near ${search}` : ''}
        </Text>
        {hasFilters && (
          <TouchableOpacity onPress={clearFilters} style={styles.clearBtn}>
            <Ionicons name="close" size={13} color={COLORS.primary} />
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Sticky top: title, search, board chips */}
      <View style={styles.top}>
        <Text style={styles.screenTitle}>Browse Requirements</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={19} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by pincode"
            placeholderTextColor={COLORS.textMuted}
            value={input}
            onChangeText={setInput}
            keyboardType="number-pad"
            maxLength={6}
            returnKeyType="search"
          />
          {input.length > 0 && (
            <TouchableOpacity onPress={() => setInput('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <FlatList
          data={BOARDS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={b => b}
          contentContainerStyle={styles.boardList}
          renderItem={({ item: b }) => (
            <TouchableOpacity
              onPress={() => setBoard(b)}
              activeOpacity={0.8}
              style={[styles.boardChip, board === b && styles.boardChipActive]}
            >
              <Text style={[styles.boardChipText, board === b && styles.boardChipTextActive]}>{b}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 60 }} size="large" />
      ) : error && listings.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="cloud-offline-outline" size={40} color={COLORS.primary} /></View>
          <Text style={styles.emptyTitle}>Something went wrong</Text>
          <Text style={styles.emptyText}>{error}</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => { setLoading(true); fetchPage(1); }}>
            <Ionicons name="refresh" size={16} color="#fff" />
            <Text style={styles.emptyBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={item => item._id}
          renderItem={({ item }) => (
            <ListingCard item={item} onPress={() => openListing(item._id)} />
          )}
          ListHeaderComponent={Header}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPage(1); }} tintColor={COLORS.primary} colors={[COLORS.primary]} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}><Ionicons name="search-outline" size={40} color={COLORS.primary} /></View>
              <Text style={styles.emptyTitle}>No requirements found</Text>
              <Text style={styles.emptyText}>
                {hasFilters ? 'Try a different board or pincode.' : 'New requirements are added every day. Check back soon.'}
              </Text>
              {hasFilters && (
                <TouchableOpacity style={styles.emptyBtn} onPress={clearFilters}>
                  <Text style={styles.emptyBtnText}>Clear Filters</Text>
                </TouchableOpacity>
              )}
            </View>
          }
          ListFooterComponent={
            loadingMore ? <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 16 }} />
              : listings.length > 0 && page >= totalPages ? <Text style={styles.end}>You've seen all requirements</Text> : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },

  top:         { backgroundColor: COLORS.white, paddingTop: 46, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  screenTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, paddingHorizontal: 20, marginBottom: 12 },
  searchBar:   { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F4FBF5', marginHorizontal: 16, borderRadius: RADIUS.lg, paddingHorizontal: 14, height: 46, borderWidth: 1.5, borderColor: COLORS.border },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text, paddingVertical: 0 },
  boardList:   { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  boardChip:   { paddingHorizontal: 16, height: 36, borderRadius: RADIUS.full, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  boardChipActive: { backgroundColor: COLORS.primary },
  boardChipText:   { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  boardChipTextActive: { color: '#fff' },

  list:        { paddingHorizontal: 16, paddingBottom: 24 },
  banner:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingLeft: 16, paddingRight: 6, paddingVertical: 8, backgroundColor: COLORS.primaryFaint, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: '#BBF7D0', overflow: 'hidden' },
  bannerTag:   { fontSize: 9, fontWeight: '800', letterSpacing: 1.2, color: COLORS.primary },
  bannerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginTop: 3, lineHeight: 22 },
  bannerSub:   { fontSize: 11, color: COLORS.textSecondary, marginTop: 4, lineHeight: 16 },
  bannerImg:   { width: 116, height: 92, borderRadius: 12 },
  resultsBar:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, marginBottom: 10 },
  resultsText: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  resultsNum:  { fontWeight: '800', color: COLORS.text },
  clearBtn:    { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: COLORS.primaryBg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.full },
  clearText:   { fontSize: 12, fontWeight: '700', color: COLORS.primary },

  card:        { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm },
  cardTop:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  classBox:    { width: 54, height: 58, borderRadius: 16, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center' },
  classLabel:  { fontSize: 8, fontWeight: '800', letterSpacing: 1, color: COLORS.primary },
  classNum:    { fontSize: 20, fontWeight: '800', color: COLORS.primary, marginTop: -1 },
  titleRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle:   { fontSize: 16, fontWeight: '800', color: COLORS.text, flexShrink: 1 },
  newTag:      { backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  newText:     { fontSize: 9, fontWeight: '800', color: '#B45309' },
  metaRow:     { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  metaText:    { fontSize: 12, color: COLORS.textSecondary, flexShrink: 1 },
  posted:      { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  priceBox:    { alignItems: 'flex-end' },
  price:       { fontSize: 17, fontWeight: '800', color: COLORS.primary },
  perMonth:    { fontSize: 10, color: COLORS.textMuted },

  chips:       { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  chip:        { backgroundColor: COLORS.primaryFaint, borderWidth: 1, borderColor: '#BBF7D0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  chipMore:    { backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' },
  chipText:    { fontSize: 11, fontWeight: '700', color: COLORS.primary },

  infoRow:     { flexDirection: 'row', gap: 16, marginTop: 12 },
  infoItem:    { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  infoText:    { fontSize: 12, color: COLORS.textSecondary, flexShrink: 1 },

  cardFooter:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.borderLight, marginTop: 12, paddingTop: 12 },
  status:      { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#F3F4F6', paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.full },
  statusOn:    { backgroundColor: COLORS.primaryBg },
  statusText:  { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  viewBtn:     { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.primary, paddingHorizontal: 16, height: 36, borderRadius: RADIUS.md },
  viewBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  empty:       { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 30 },
  emptyIcon:   { width: 84, height: 84, borderRadius: 42, backgroundColor: COLORS.primaryBg, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle:  { fontSize: 17, fontWeight: '800', color: COLORS.text },
  emptyText:   { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  emptyBtn:    { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.primary, paddingHorizontal: 22, height: 44, borderRadius: RADIUS.md, marginTop: 18 },
  emptyBtnText:{ color: '#fff', fontSize: 14, fontWeight: '700' },
  end:         { textAlign: 'center', color: COLORS.textMuted, fontSize: 12, marginVertical: 16 },
});
