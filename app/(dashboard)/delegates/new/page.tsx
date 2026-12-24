import { Suspense } from "react";
import NewDelegateClient from "./NewDelegateClient";

export const instant = false;

export default function NewDelegatePage() {
  return (
    <Suspense fallback={null}>
      <NewDelegateClient />
    </Suspense>
  );
}
