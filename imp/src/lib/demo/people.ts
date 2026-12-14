import type { ProfileRow } from '../models';

// Sample people for the browser demo. Pictures are drawn as SVG so nothing loads from outside.

const svg = (body: string, w = 600, h = 600) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

/** A moody "photo" of a person against a scene, in a given hue. */
export function portrait(hue: number, scene: 'city' | 'studio' | 'track' | 'snow' | 'stage' | 'desk') {
  const bg = `<defs><linearGradient id="b" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},28%,30%)"/><stop offset="1" stop-color="hsl(${hue},30%,9%)"/></linearGradient>
    <radialGradient id="l" cx=".7" cy=".25" r=".6"><stop offset="0" stop-color="hsl(${hue},60%,70%)" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
    <rect width="600" height="600" fill="url(#b)"/><rect width="600" height="600" fill="url(#l)"/>`;
  const scenes: Record<typeof scene, string> = {
    city: `<g fill="hsl(${hue},20%,12%)"><rect x="0" y="300" width="90" height="300"/><rect x="100" y="240" width="70" height="360"/><rect x="430" y="260" width="80" height="340"/><rect x="520" y="200" width="80" height="400"/></g>
      <g fill="hsl(45,90%,70%)" opacity=".5">${[...Array(14)].map((_, i) => `<rect x="${(i * 37) % 560 + 15}" y="${270 + ((i * 53) % 260)}" width="7" height="10"/>`).join('')}</g>`,
    studio: `<rect x="60" y="120" width="220" height="150" rx="8" fill="hsl(${hue},15%,8%)"/><polyline points="80,240 130,200 170,215 250,150" fill="none" stroke="#eee" stroke-width="6"/><rect x="0" y="470" width="600" height="130" fill="hsl(${hue},20%,10%)"/>`,
    track: `<circle cx="300" cy="250" r="120" fill="hsl(30,90%,65%)" opacity=".85"/><g stroke="hsl(10,60%,75%)" stroke-width="5" opacity=".6">${[...Array(6)].map((_, i) => `<line x1="${300 - i * 10}" y1="420" x2="${120 - i * 60}" y2="600"/><line x1="${300 + i * 10}" y1="420" x2="${480 + i * 60}" y2="600"/>`).join('')}</g>`,
    snow: `<polygon points="0,380 140,200 260,340 380,170 600,400 600,600 0,600" fill="hsl(${hue},20%,80%)" opacity=".8"/><polygon points="0,470 600,420 600,600 0,600" fill="#f4f6fa"/>`,
    stage: `<g fill="hsl(${hue},40%,60%)" opacity=".25"><polygon points="120,0 160,0 260,600 40,600"/><polygon points="440,0 480,0 560,600 340,600"/></g><rect x="0" y="480" width="600" height="120" fill="#0a0a0c"/>`,
    desk: `<rect x="0" y="430" width="600" height="170" fill="hsl(${hue},18%,14%)"/><rect x="170" y="300" width="260" height="140" rx="10" fill="#111"/><rect x="185" y="312" width="230" height="112" rx="4" fill="hsl(${hue},40%,35%)"/>`,
  };
  const person = `<g fill="hsl(${hue},12%,6%)"><circle cx="300" cy="300" r="78"/><path d="M150 600c0-120 66-190 150-190s150 70 150 190z"/></g>`;
  return svg(bg + scenes[scene] + person);
}

type Seed = Pick<ProfileRow, 'handle' | 'display_name' | 'type' | 'city' | 'uni' | 'bio' | 'looking_for' | 'can_help_with' | 'interests' | 'verified_person'> & {
  hue: number; scene: Parameters<typeof portrait>[1]; followers: number; connects: number; posts: number;
};

const SEEDS: Seed[] = [
  { handle: 'tobe.studio', display_name: 'Tobe Adeyemi', type: 'business', city: 'London', uni: "King's", hue: 32, scene: 'desk',
    bio: 'Testing ideas in 30-day sprints. Currently: phone cases.', looking_for: 'A supplier in London', can_help_with: 'Shopify, first sales',
    interests: ['ecommerce', 'startups'], verified_person: true, followers: 1890, connects: 135, posts: 5 },
  { handle: 'mara.wav', display_name: 'Mara Okafor', type: 'creative', city: 'Manchester', uni: null, hue: 280, scene: 'stage',
    bio: 'Producer and DJ. Two EPs out, third on the way. Running a monthly night in Ancoats.', looking_for: 'A vocalist and a venue for March', can_help_with: 'Mixing, Ableton',
    interests: ['music', 'events'], verified_person: true, followers: 4210, connects: 212, posts: 18 },
  { handle: 'dee.runs', display_name: 'Dee Mensah', type: 'athlete', city: 'Brighton', uni: 'Sussex', hue: 15, scene: 'track',
    bio: '800m runner. Coaching beginners on Saturdays and building a run club that actually feels welcoming.', looking_for: 'Brands for a club kit', can_help_with: 'Training plans',
    interests: ['running', 'coaching'], verified_person: true, followers: 960, connects: 88, posts: 12 },
  { handle: 'jem.rides', display_name: 'Jem Clarke', type: 'athlete', city: 'Chamonix', uni: null, hue: 215, scene: 'snow',
    bio: 'Season worker turned ski filmmaker. Editing edits for small brands between shifts.', looking_for: 'Editors to swap work with', can_help_with: 'Premiere, filming on snow',
    interests: ['skiing', 'film'], verified_person: false, followers: 2300, connects: 64, posts: 9 },
  { handle: 'zara.builds', display_name: 'Zara Hussain', type: 'business', city: 'Birmingham', uni: 'Aston', hue: 190, scene: 'city',
    bio: 'Second-year CS student building a tutoring marketplace. 140 paying students so far.', looking_for: 'A co-founder who can sell', can_help_with: 'React, Supabase',
    interests: ['startups', 'edtech'], verified_person: true, followers: 1320, connects: 97, posts: 7 },
  { handle: 'lowkey.threads', display_name: 'Kai Oduya', type: 'brand', city: 'Leeds', uni: null, hue: 350, scene: 'studio',
    bio: 'Small-batch streetwear. Every drop sells out in a day, so we are looking for creators to grow with.', looking_for: 'Creators under 10K for a paid collab', can_help_with: 'Sampling, manufacturers',
    interests: ['streetwear', 'fashion'], verified_person: true, followers: 8700, connects: 41, posts: 22 },
];

export type DemoStats = { followers: number; following: number; connects: number; posts: number };

export function seedPeople(): { profiles: ProfileRow[]; stats: Record<string, DemoStats> } {
  const profiles: ProfileRow[] = [];
  const stats: Record<string, DemoStats> = {};
  SEEDS.forEach((s, i) => {
    const id = `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
    profiles.push({
      id, handle: s.handle, display_name: s.display_name, type: s.type, city: s.city, uni: s.uni, country: 'UK',
      lat: null, lng: null, show_on_globe: true, bio: s.bio, looking_for: s.looking_for, can_help_with: s.can_help_with,
      interests: s.interests, avatar_url: portrait(s.hue, s.scene), cover_url: null, is_minor: false,
      verified_person: s.verified_person, linked_accounts: false, proven_results: false, imp_plus: false,
      created_at: new Date(2026, 8 + (i % 3), 3 + i).toISOString(), updated_at: new Date().toISOString(),
    });
    stats[id] = { followers: s.followers, following: Math.round(s.followers / 9), connects: s.connects, posts: s.posts };
  });
  return { profiles, stats };
}

/** A ready-made account so people can look around without typing anything. */
export const SAMPLE_ACCOUNT = {
  email: 'ada@demo.imp',
  password: 'demo-password',
  profile: {
    handle: 'ada.obi', display_name: 'Ada Obi', type: 'business' as const, city: 'London', uni: "King's College London",
    bio: 'Building an app, a streetwear brand and a coaching career.', looking_for: 'A developer, early users',
    can_help_with: 'Branding, first 100 customers', interests: ['streetwear', 'coaching'],
    avatar_url: portrait(225, 'city'),
  },
};
