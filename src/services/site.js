import { useCallback, useEffect, useState } from 'react';
import api from './api';

// Content the admin edits on the website (Site Content + Hero Editor).
// These defaults show until the server answers, and if it can't be reached.
export const DEFAULT_SITE_STATE = {
  site: {
    stats: [
      { value: '5,000+',  label: 'Families Served' },
      { value: '2,000+',  label: 'Active Tutors' },
      { value: '10,000+', label: 'Successful Matches' },
      { value: '50+',     label: 'Cities Covered' },
    ],
    testimonials: [],
    contact: { address: 'Bangalore, Karnataka', phone: '+91 98765 43210', email: 'support@tutorconnect.in' },
    social: { facebook: '', instagram: '', linkedin: '', youtube: '' },
    about: {
      title: 'Making quality education accessible',
      text: 'We connect parents with qualified, experienced home tutors through a safe, transparent and easy platform.',
    },
  },
  hero: {
    heading: 'Find the Perfect Home Tutor for Your Child',
    subtext: "Connect with experienced and verified tutors in your area. Post your requirement and get the best tutors for your child's success.",
    imageUrl: '',
  },
  live: null,
};

let cache = null;
let cachedAt = 0;
const TTL = 5 * 60 * 1000;

export async function fetchSite(force = false) {
  if (!force && cache && Date.now() - cachedAt < TTL) return cache;
  try {
    const res = await api.get('/site');
    if (res.data?.success) {
      cache = {
        site: { ...DEFAULT_SITE_STATE.site, ...res.data.site },
        hero: { ...DEFAULT_SITE_STATE.hero, ...res.data.hero },
        live: res.data.live || null,
      };
      cachedAt = Date.now();
      return cache;
    }
  } catch {}
  return cache || DEFAULT_SITE_STATE;
}

export function useSite() {
  const [state, setState] = useState(cache || DEFAULT_SITE_STATE);

  useEffect(() => {
    let alive = true;
    fetchSite().then(s => { if (alive) setState(s); });
    return () => { alive = false; };
  }, []);

  const refresh = useCallback(async () => {
    const s = await fetchSite(true);
    setState(s);
    return s;
  }, []);

  return { ...state, refresh };
}
