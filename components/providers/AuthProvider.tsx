
// "use client";

// import {
//   createContext,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";

// import {
//   refreshSession,
//   apiRequest,
//   type AuthUser,
// } from "@/lib/api";

// type AuthContextType = {
//   user: AuthUser | null;
//   isLoading: boolean;
//   setUser: (user: AuthUser | null) => void;
// };

// const AuthContext = createContext<AuthContextType | undefined>(
//   undefined
// );

// export function AuthProvider({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const [user, setUser] = useState<AuthUser | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     let mounted = true;

//     async function initializeAuth() {
//       if (window.location.pathname === "/login") {
//   setIsLoading(false);
//   return;
// }
//       try {
//         // Restore access token using the HTTP-only refresh cookie.
//         const authenticated = await refreshSession();

//         if (!authenticated) {
//           if (mounted) setUser(null);
//           return;
//         }

//         // Get the currently authenticated user.
//         const currentUser = await apiRequest<AuthUser>("/auth/me");

//         if (mounted) {
//           setUser(currentUser);
//         }
//       } catch (error) {
//         console.error(
//           "[AUTH INITIALIZATION ERROR]",
//           error
//         );

//         if (mounted) {
//           setUser(null);
//         }
//       } finally {
//         if (mounted) {
//           setIsLoading(false);
//         }
//       }
//     }

//     initializeAuth();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         isLoading,
//         setUser,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext);

//   if (!context) {
//     throw new Error(
//       "useAuth must be used within AuthProvider"
//     );
//   }

//   return context;
// }
























































// "use client";

// import {
//   createContext,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";

// import {
//   getAccessToken,
//   setAccessToken,
//   clearAuth,
//   refreshSession,
//   apiRequest,
//   type AuthUser,
// } from "@/lib/api";
// import { usePathname } from "next/navigation";
// type AuthContextType = {
//   user: AuthUser | null;
//   isLoading: boolean;
//   setUser: (user: AuthUser | null) => void;
// };

// type MeResponse = {
//   user: AuthUser;
// };

// const AuthContext = createContext<AuthContextType | undefined>(
//   undefined
// );

// export function AuthProvider({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const [user, setUser] = useState<AuthUser | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
// const pathname = usePathname();
//  useEffect(() => {
//   let mounted = true;

//   async function initializeAuth() {
//     try {
//       let token = getAccessToken();

//       // Don't attempt refresh when opening the login page
//       // without an existing access token.
//       if (!token && pathname === "/login") {
//         if (mounted) setUser(null);
//         return;
//       }

//       if (!token) {
//         const refreshed = await refreshSession();

//         if (!refreshed) {
//           clearAuth();
//           if (mounted) setUser(null);
//           return;
//         }

//         token = getAccessToken();
//       }

//       if (!token) {
//         clearAuth();
//         if (mounted) setUser(null);
//         return;
//       }

//       const response = await apiRequest<{ user: AuthUser }>(
//         "/auth/me",
//       );

//       if (mounted) {
//         setUser(response.user);
//       }
//     } catch (error) {
//       console.error("[AUTH INITIALIZATION ERROR]", error);
//       clearAuth();

//       if (mounted) {
//         setUser(null);
//       }
//     } finally {
//       if (mounted) {
//         setIsLoading(false);
//       }
//     }
//   }

//   initializeAuth();

//   return () => {
//     mounted = false;
//   };
// }, [pathname]);

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         isLoading,
//         setUser,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuth() {
//   const context = useContext(AuthContext);

//   if (!context) {
//     throw new Error(
//       "useAuth must be used within AuthProvider"
//     );
//   }

//   return context;
// }




















"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getAccessToken,
  clearAuth,
  refreshSession,
  apiRequest,
  type AuthUser,
} from "@/lib/api";
type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Share an in-flight initialization between React Strict Mode's
// development-only effect re-run. This prevents duplicate /auth/me calls.
let authInitializationPromise: Promise<AuthUser | null> | null = null;

function initializeAuthOnce(): Promise<AuthUser | null> {
  if (authInitializationPromise) {
    return authInitializationPromise;
  }

  authInitializationPromise = (async () => {
    try {
      let token = getAccessToken();

      // Avoid attempting refresh on the login page when no token exists.
      if (!token && window.location.pathname === "/login") {
        return null;
      }

      if (!token) {
        const refreshed = await refreshSession();

        if (!refreshed) {
          clearAuth();
          return null;
        }

        token = getAccessToken();
      }

      if (!token) {
        clearAuth();
        return null;
      }

      const response = await apiRequest<{ user: AuthUser }>("/auth/me");
      return response.user;
    } catch (error) {
      console.error("[AUTH INITIALIZATION ERROR]", error);
      clearAuth();
      return null;
    }
  })().finally(() => {
    authInitializationPromise = null;
  });

  return authInitializationPromise;
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const currentUser = await initializeAuthOnce();

        if (mounted) {
          setUser(currentUser);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}
