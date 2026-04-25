import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_SESSION_TOKEN, ADMIN_COOKIE } from '@/lib/adminAuth';
import AdminDashboard from './AdminDashboard';

export default async function AdminPage() {
  const cookieStore = await cookies();
  if (cookieStore.get(ADMIN_COOKIE)?.value !== ADMIN_SESSION_TOKEN) {
    redirect('/admin/login');
  }

  return <AdminDashboard />;
}
