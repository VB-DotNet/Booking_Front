import { Suspense } from "react";
import NewCustomerClient from "./NewCustomerClient";

export const instant = false;

export default function NewCustomerPage() {
  return (
    <Suspense fallback={null}>
      <NewCustomerClient />
    </Suspense>
  );
}
