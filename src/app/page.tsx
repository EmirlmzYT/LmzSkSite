import { HomeShowcase } from "@/components/site/home-showcase";
import { getHomeData } from "@/lib/site-data";

export default async function HomePage() {
  const { page, featuredBranches, announcements, layout } = await getHomeData();

  return <HomeShowcase settings={layout.settings} page={page} branches={featuredBranches} announcements={announcements} />;
}
