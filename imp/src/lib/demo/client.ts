import type { ProfileRow } from '../models';
import { SAMPLE_ACCOUNT, seedPeople, type DemoStats } from './people';

/**
 * A tiny in-browser stand-in for the parts of supabase-js the app uses, for the
 * click-through demo (EXPO_PUBLIC_DEMO=1). Data lives in this browser only.
 * It follows the same rules as the real database where they matter: handles
 * are unique, you can only edit your own profile, trust fields can't be set.
 */

type DemoUser = { id: string; email: string; password: string };
type DemoSession = { access_token: string; refresh_token: string; user: { id: string; email: string } };
type DB = { users: DemoUser[]; profiles: ProfileRow[]; stats: Record<string, DemoStats>; session: DemoSession | null };

const KEY = 'imp-demo-v1';
const WRITABLE = new Set([
  'handle', 'display_name', 'type', 'uni', 'city', 'country', 'lat', 'lng', 'show_on_globe',
  'bio', 'looking_for', 'can_help_with', 'interests', 'avatar_url', 'cover_url',
]);

function fresh(): DB {
  const { profiles, stats } = seedPeople();
  return { users: [], profiles, stats, session: null };
}

function load(): DB {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {}
  return fresh();
}

let db = load();
function save() {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(db));
  } catch {}
}

const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
const wait = <T,>(v: T, ms = 180) => new Promise<T>((res) => setTimeout(() => res(v), ms));
const err = (message: string, code?: string) => ({ message, code });

// ── auth ──
type Listener = (event: string, session: DemoSession | null) => void;
const listeners = new Set<Listener>();
function setSession(s: DemoSession | null, event: string) {
  db.session = s;
  save();
  listeners.forEach((l) => l(event, s));
}
const sessionFor = (u: DemoUser): DemoSession => ({
  access_token: 'demo',
  refresh_token: 'demo',
  user: { id: u.id, email: u.email },
});

const auth = {
  async getSession() {
    return { data: { session: db.session }, error: null };
  },
  onAuthStateChange(cb: Listener) {
    listeners.add(cb);
    return { data: { subscription: { unsubscribe: () => listeners.delete(cb) } } };
  },
  async signUp({ email, password }: { email: string; password: string }) {
    const e = email.toLowerCase();
    if (db.users.some((u) => u.email === e)) return wait({ data: { session: null, user: null }, error: err('User already registered') });
    const u = { id: uuid(), email: e, password };
    db.users.push(u);
    const s = sessionFor(u);
    setSession(s, 'SIGNED_IN');
    return wait({ data: { session: s, user: s.user }, error: null });
  },
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const u = db.users.find((x) => x.email === email.toLowerCase() && x.password === password);
    if (!u) return wait({ data: { session: null, user: null }, error: err('Invalid login credentials') });
    const s = sessionFor(u);
    setSession(s, 'SIGNED_IN');
    return wait({ data: { session: s, user: s.user }, error: null });
  },
  async signOut() {
    setSession(null, 'SIGNED_OUT');
    return { error: null };
  },
  async signInWithIdToken() {
    return { data: null, error: err('Social sign-in isn’t available in the demo.') };
  },
  async signInWithOAuth() {
    return { data: { url: null }, error: err('Social sign-in isn’t available in the demo.') };
  },
  async exchangeCodeForSession() {
    return { data: null, error: err('Not available in the demo.') };
  },
  startAutoRefresh() {},
  stopAutoRefresh() {},
};

/** Sign in as the ready-made sample account, creating it the first time. */
export async function signInAsSample() {
  let u = db.users.find((x) => x.email === SAMPLE_ACCOUNT.email);
  if (!u) {
    u = { id: uuid(), email: SAMPLE_ACCOUNT.email, password: SAMPLE_ACCOUNT.password };
    db.users.push(u);
    let handle = SAMPLE_ACCOUNT.profile.handle;
    if (db.profiles.some((p) => p.handle === handle)) handle = `${handle}${db.users.length}`;
    db.profiles.push(blankProfile(u.id, { ...SAMPLE_ACCOUNT.profile, handle }));
    db.stats[u.id] = { followers: 214, following: 180, connects: 4, posts: 0 };
  }
  setSession(sessionFor(u), 'SIGNED_IN');
}

/** Wipe everything back to the starting sample data. */
export function resetDemo() {
  db = fresh();
  save();
  listeners.forEach((l) => l('SIGNED_OUT', null));
}

function blankProfile(id: string, fields: Partial<ProfileRow>): ProfileRow {
  const now = new Date().toISOString();
  return {
    id, handle: '', display_name: '', type: 'creative', uni: null, city: null, country: null, lat: null, lng: null,
    show_on_globe: true, bio: null, looking_for: null, can_help_with: null, interests: [], avatar_url: null,
    cover_url: null, is_minor: false, verified_person: false, linked_accounts: false, proven_results: false,
    imp_plus: false, created_at: now, updated_at: now, ...fields,
  };
}

// ── profiles table ──
type Filter = (p: ProfileRow) => boolean;

type Result = { data: unknown; error: unknown };

class Query implements PromiseLike<Result> {
  private filters: Filter[] = [];
  private op: 'select' | 'insert' | 'update' = 'select';
  private payload: Record<string, unknown> = {};
  private sort: { col: keyof ProfileRow; asc: boolean } | null = null;
  private max = Infinity;
  private cols = '*';

  select(cols = '*') {
    this.cols = cols;
    return this;
  }
  insert(row: Record<string, unknown>) {
    this.op = 'insert';
    this.payload = row;
    return this;
  }
  update(fields: Record<string, unknown>) {
    this.op = 'update';
    this.payload = fields;
    return this;
  }
  eq(col: keyof ProfileRow, v: unknown) {
    this.filters.push((p) => p[col] === v);
    return this;
  }
  neq(col: keyof ProfileRow, v: unknown) {
    this.filters.push((p) => p[col] !== v);
    return this;
  }
  order(col: keyof ProfileRow, opts?: { ascending?: boolean }) {
    this.sort = { col, asc: opts?.ascending ?? true };
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  maybeSingle() {
    return this.run().then(({ data, error }) => ({ data: (data as unknown[] | null)?.[0] ?? null, error }));
  }
  single() {
    return this.run().then(({ data, error }) => {
      const row = (data as unknown[] | null)?.[0];
      return row ? { data: row, error } : { data: null, error: error ?? err('No rows found') };
    });
  }
  then<A = Result, B = never>(
    ok?: ((v: Result) => A | PromiseLike<A>) | null,
    bad?: ((e: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return this.run().then(ok, bad);
  }

  private pick(p: ProfileRow) {
    if (this.cols === '*') return { ...p };
    return Object.fromEntries(this.cols.split(',').map((c) => [c.trim(), p[c.trim() as keyof ProfileRow]]));
  }

  private async run(): Promise<{ data: unknown; error: unknown }> {
    const me = db.session?.user.id;
    if (!me) return wait({ data: [], error: null });
    const keys = Object.keys(this.payload);
    if (this.op !== 'select' && keys.some((k) => k !== 'id' && !WRITABLE.has(k)))
      return wait({ data: null, error: err('permission denied for table profiles', '42501') });
    const handle = this.payload.handle as string | undefined;

    if (this.op === 'insert') {
      if (this.payload.id !== me) return wait({ data: null, error: err('new row violates row-level security policy', '42501') });
      if (db.profiles.some((p) => p.id === me || p.handle === handle))
        return wait({ data: null, error: err('duplicate key value', '23505') });
      const row = blankProfile(me, this.payload as Partial<ProfileRow>);
      db.profiles.push(row);
      db.stats[me] = { followers: 0, following: 0, connects: 0, posts: 0 };
      save();
      return wait({ data: [this.pick(row)], error: null });
    }

    let rows = db.profiles.filter((p) => this.filters.every((f) => f(p)));
    if (this.op === 'update') {
      rows = rows.filter((p) => p.id === me); // RLS: only your own row
      if (handle && db.profiles.some((p) => p.handle === handle && p.id !== me))
        return wait({ data: null, error: err('duplicate key value', '23505') });
      rows.forEach((p) => Object.assign(p, this.payload, { updated_at: new Date().toISOString() }));
      save();
    }
    if (this.sort) {
      const { col, asc } = this.sort;
      rows = [...rows].sort((a, b) => (String(a[col]) < String(b[col]) ? -1 : 1) * (asc ? 1 : -1));
    }
    return wait(
      { data: rows.slice(0, this.max).map((p) => this.pick(p)), error: null },
      this.op === 'select' ? 120 : 250,
    );
  }
}

export const demoClient = {
  auth,
  from(table: string) {
    if (table !== 'profiles') throw new Error(`Demo has no table ${table}`);
    return new Query();
  },
  async rpc(fn: string, args: { p: string }) {
    if (fn !== 'profile_stats') return { data: null, error: err(`No function ${fn}`) };
    const s = db.stats[args.p] ?? { followers: 0, following: 0, connects: 0, posts: 0 };
    return wait({ data: [s], error: null }, 100);
  },
  storage: {
    from() {
      return {
        async upload() {
          return { data: null, error: err('Upload goes straight to the profile in the demo.') };
        },
        getPublicUrl(path: string) {
          return { data: { publicUrl: path } };
        },
      };
    },
  },
};
