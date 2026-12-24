import NewDelegateClient from "../../new/NewDelegateClient";

export const instant = false;

export default async function EditDelegatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <NewDelegateClient delegateId={id} />;
}
