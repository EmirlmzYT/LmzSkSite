import { cookies } from "next/headers";

import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { LoginForm } from "@/components/admin/login-form";
import { SESSION_COOKIE_NAME, getAuthUserByToken } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/admin-data";
import { ensureBootstrapData } from "@/lib/bootstrap";

export const metadata = {
  title: "Yönetim",
};

export default async function AdminPage() {
  await ensureBootstrapData();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await getAuthUserByToken(token);

  if (!user) {
    return (
      <section className="admin-page-shell py-10">
        <LoginForm />
      </section>
    );
  }

  const initialData = await getAdminDashboardData(user);

  return (
    <section className="admin-page-shell py-10">
      <AdminDashboard initialData={initialData} />
    </section>
  );
}
