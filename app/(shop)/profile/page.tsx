import { getViewer } from '@/lib/viewer';
import type { Product } from '@/lib/types';
import ProfileForm from '../../_components/ProfileForm';
import KaapiCard from '../../_components/KaapiCard';
import Favourites from '../../_components/Favourites';

export default async function ProfilePage() {
  const { sb, user, profile } = await getViewer();
  const { data: wish } = await sb.from('wishlist').select('products(*)').eq('user_id', user?.id ?? '');
  const favourites = (wish ?? []).map((w) => w.products as unknown as Product).filter(Boolean);

  return (
    <>
      <h1 className="page-title">Your Details <span className="section-ta">உங்கள் விவரம்</span></h1>
      <div className="profile-layout">
        <ProfileForm profile={profile} email={user?.email ?? ''} />
        <KaapiCard points={profile?.kaapi_points ?? 0} name={profile?.full_name ?? user?.email ?? ''} />
      </div>
      <Favourites products={favourites} />
    </>
  );
}
