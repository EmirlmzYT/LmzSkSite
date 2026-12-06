import { ParentPanel } from "@/components/site/parent-panel";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return buildPageMetadata({
    title: "Veli Paneli",
    description: "OTP doğrulaması ile veli paneline giriş yaparak devam, aidat ve duyuruları görüntüleyin.",
    path: "/veli/panel",
  });
}

export default function ParentPanelPage() {
  return (
    <section className="page-shell py-12 sm:py-14">
      <ParentPanel />
    </section>
  );
}
