import type { Enums, Tables } from './database.types';

// Friendly names for the generated database types.
export type PersonType = Enums<'person_type'>;
export type ProfileRow = Tables<'profiles'>;

// Fields a user may write themselves (matches the column grants in the migration).
export type ProfileWritable = Pick<
  ProfileRow,
  | 'handle' | 'display_name' | 'type' | 'uni' | 'city' | 'country' | 'lat' | 'lng'
  | 'show_on_globe' | 'bio' | 'looking_for' | 'can_help_with' | 'interests'
  | 'avatar_url' | 'cover_url'
>;

export type ProfileStats = { followers: number; following: number; connects: number; posts: number };
