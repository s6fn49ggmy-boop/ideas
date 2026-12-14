import type { PersonType, ProfileRow, ProfileWritable } from '@/lib/models';

// Keep these in step with the checks in supabase/migrations.
export const LIMITS = {
  displayName: 50,
  bio: 280,
  lookingFor: 140,
  canHelpWith: 140,
  city: 80,
  uni: 80,
  interests: 8,
  interestLength: 24,
} as const;

export const PERSON_TYPES: { value: PersonType; label: string; hint: string }[] = [
  { value: 'business', label: 'Business', hint: 'Side hustles, startups, selling things' },
  { value: 'creative', label: 'Creative', hint: 'Music, film, fashion, design, art' },
  { value: 'athlete', label: 'Athlete', hint: 'Training, competing, coaching' },
  { value: 'influencer', label: 'Influencer', hint: 'Growing an audience, making content' },
  { value: 'brand', label: 'Brand', hint: 'A company looking for young talent' },
];

export const HANDLE_RE = /^[a-z0-9._]{3,24}$/;

/** Turn whatever someone types into a valid-looking handle: lowercase, no @, no spaces. */
export function normalizeHandle(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 24);
}

export function handleError(handle: string): string | null {
  if (handle.length < 3) return 'At least 3 characters';
  if (handle.length > 24) return '24 characters max';
  if (!HANDLE_RE.test(handle)) return 'Use letters, numbers, dots and underscores';
  if (/^[._]|[._]$/.test(handle)) return "Can't start or end with a dot or underscore";
  if (/[._]{2}/.test(handle)) return "Can't have two dots or underscores in a row";
  return null;
}

/** A starting handle from someone's name, e.g. "Tobe Adeyemi" → "tobe.adeyemi". */
export function suggestHandle(name: string): string {
  const base = normalizeHandle(
    name
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, ''),
  ).replace(/[._]{2,}/g, '.').replace(/^[._]+|[._]+$/g, '');
  return base.length >= 3 ? base : '';
}

/** Interests come in as free text ("streetwear, #coaching  Film"). Return clean, unique tags. */
export function parseInterests(input: string | string[]): string[] {
  const parts = Array.isArray(input) ? input : input.split(/[,\n]+/);
  const out: string[] = [];
  for (const raw of parts) {
    const tag = raw
      .trim()
      .toLowerCase()
      .replace(/^[#@]+/, '')
      .replace(/\s+/g, '')
      .replace(/[^a-z0-9._-]/g, '')
      .slice(0, LIMITS.interestLength);
    if (tag && !out.includes(tag)) out.push(tag);
    if (out.length === LIMITS.interests) break;
  }
  return out;
}

/** Text to an @tag: "Hemel Hempstead" → "hemelhempstead". */
export function slugTag(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** The @tag pills on a profile: type, uni, city, then interests, without repeats. */
export function profileTags(p: Pick<ProfileRow, 'type' | 'uni' | 'city' | 'interests'>): string[] {
  const tags = [p.type, p.uni && slugTag(p.uni), p.city && slugTag(p.city), ...(p.interests ?? [])]
    .filter((t): t is string => !!t);
  return [...new Set(tags)];
}

/** 214 → "214", 1890 → "1.9K", 12_400 → "12K", 2_300_000 → "2.3M". */
export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  const [div, suffix] = n < 1_000_000 ? [1000, 'K'] : [1_000_000, 'M'];
  const v = n / div;
  const s = v < 10 ? (Math.floor(v * 10) / 10).toFixed(1).replace(/\.0$/, '') : String(Math.floor(v));
  return s + suffix;
}

/** Split a name over two lines like the prototype ("Tobe / Adeyemi"). One word stays on one line. */
export function nameLines(name: string): string[] {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  return [words[0], words.slice(1).join(' ')];
}

const blankToNull = (s: string | null | undefined) => {
  const t = (s ?? '').trim();
  return t ? t : null;
};

export type ProfileDraft = {
  display_name: string;
  handle: string;
  type: PersonType | null;
  city: string;
  uni: string;
  bio: string;
  looking_for: string;
  can_help_with: string;
  interests: string[];
  show_on_globe: boolean;
};

export const emptyDraft: ProfileDraft = {
  display_name: '',
  handle: '',
  type: null,
  city: '',
  uni: '',
  bio: '',
  looking_for: '',
  can_help_with: '',
  interests: [],
  show_on_globe: true,
};

export type DraftErrors = Partial<Record<keyof ProfileDraft, string>>;

export function validateDraft(d: ProfileDraft): DraftErrors {
  const e: DraftErrors = {};
  const name = d.display_name.trim();
  if (!name) e.display_name = 'Add your name';
  else if (name.length > LIMITS.displayName) e.display_name = `${LIMITS.displayName} characters max`;
  const h = handleError(d.handle);
  if (h) e.handle = h;
  if (!d.type) e.type = 'Pick one';
  if (!d.city.trim()) e.city = 'Add the city you’re based in';
  else if (d.city.trim().length > LIMITS.city) e.city = `${LIMITS.city} characters max`;
  if (d.uni.trim().length > LIMITS.uni) e.uni = `${LIMITS.uni} characters max`;
  if (d.bio.trim().length > LIMITS.bio) e.bio = `${LIMITS.bio} characters max`;
  if (d.looking_for.trim().length > LIMITS.lookingFor) e.looking_for = `${LIMITS.lookingFor} characters max`;
  if (d.can_help_with.trim().length > LIMITS.canHelpWith) e.can_help_with = `${LIMITS.canHelpWith} characters max`;
  if (d.interests.length > LIMITS.interests) e.interests = `${LIMITS.interests} max`;
  return e;
}

/** Draft → the columns we send to Supabase. Empty optional fields become null. */
export function draftToRow(d: ProfileDraft): Omit<ProfileWritable, 'lat' | 'lng' | 'country' | 'avatar_url' | 'cover_url'> {
  return {
    display_name: d.display_name.trim().replace(/\s+/g, ' '),
    handle: d.handle,
    type: d.type ?? 'creative',
    city: blankToNull(d.city),
    uni: blankToNull(d.uni),
    bio: blankToNull(d.bio),
    looking_for: blankToNull(d.looking_for),
    can_help_with: blankToNull(d.can_help_with),
    interests: parseInterests(d.interests),
    show_on_globe: d.show_on_globe,
  };
}

export function rowToDraft(p: ProfileRow): ProfileDraft {
  return {
    display_name: p.display_name,
    handle: p.handle,
    type: p.type,
    city: p.city ?? '',
    uni: p.uni ?? '',
    bio: p.bio ?? '',
    looking_for: p.looking_for ?? '',
    can_help_with: p.can_help_with ?? '',
    interests: p.interests ?? [],
    show_on_globe: p.show_on_globe,
  };
}
