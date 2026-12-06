import { cookies } from "next/headers";

import { AnalyticsOverview } from "@/components/admin/analytics-overview";
import { LoginForm } from "@/components/admin/login-form";
import { SESSION_COOKIE_NAME, getAuthUserByToken } from "@/lib/auth";

export const metadata = {
  title: "Analitik",
};

export default async function AnalyticsAdminPage() {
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

  return (
    <section className="admin-page-shell py-10">
      <AnalyticsOverview />
    </section>
  );
}
