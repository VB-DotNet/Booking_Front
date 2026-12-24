export const instant = false;

import NewDelegateClient from "../new/NewDelegateClient";

type DelegatePageProps = {
  params: Promise<{ id: string }>;
};

export default async function DelegatePage({ params }: DelegatePageProps) {
  const { id } = await params;

  return <NewDelegateClient delegateId={decodeURIComponent(id)} readOnly />;
}
