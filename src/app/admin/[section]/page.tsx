import { notFound } from "next/navigation";
import { AdminWorkspace } from "@/components/admin/admin-workspace";
import { adminPages } from "@/lib/admin-pages";

export function generateStaticParams() {
  return Object.keys(adminPages).map(section => ({ section }));
}

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const config = adminPages[section];
  if (!config) notFound();
  return <AdminWorkspace section={section} config={config}/>;
}
