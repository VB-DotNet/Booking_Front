import { Suspense } from "react";
import NewCustomerClient from "../../new/NewCustomerClient";

export const instant = false;

export default async function EditCustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string; readonly?: string }>;
}) {
  const { id } = await params;
  const resolvedSearch = await searchParams;
  const readOnly =
    resolvedSearch.mode === "view" || resolvedSearch.readonly === "true";

  return (
    <Suspense fallback={null}>
      <NewCustomerClient customerId={id} readOnly={readOnly} />
    </Suspense>
  );
}
