"use client";

import { useEffect, useRef } from "react";

export function useUnsavedChangesWarning(isDirty: boolean) {
  const dirtyRef = useRef(isDirty);

  useEffect(() => {
    dirtyRef.current = isDirty;
  }, [isDirty]);

  useEffect(() => {
    const message =
      "You have unsaved changes. Are you sure you want to leave this page?";

    const handleAppNavigation = (event: Event) => {
      if (!dirtyRef.current) return;

      const navigationEvent = event as CustomEvent<{ href?: string }>;
      const href = navigationEvent.detail?.href;
      if (!href) return;

      const destination = new URL(href, window.location.href);
      const current =
        window.location.pathname + window.location.search + window.location.hash;
      const next =
        destination.pathname + destination.search + destination.hash;

      if (next !== current && !window.confirm(message)) {
        event.preventDefault();
      }
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };

    const handlePopState = () => {
      if (!dirtyRef.current) return;
      if (!window.confirm(message)) {
        window.history.pushState(
          { ...(window.history.state ?? {}), unsavedChangesGuard: true },
          "",
          window.location.href,
        );
      }
    };

    window.addEventListener("app:navigate", handleAppNavigation);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("app:navigate", handleAppNavigation);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);
}
