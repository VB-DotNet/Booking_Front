import { redirect } from "next/navigation";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/customers/${encodeURIComponent(id)}/edit?readonly=true`);
}
