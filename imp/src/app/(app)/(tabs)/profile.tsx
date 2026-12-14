import { ProfileView } from '@/features/profile/ProfileView';
import { useMyProfile } from '@/features/profile/api';

export default function MyProfileScreen() {
  const { data: me } = useMyProfile();
  if (!me) return null;
  return <ProfileView profile={me} isMe />;
}
