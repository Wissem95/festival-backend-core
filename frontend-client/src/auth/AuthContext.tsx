import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { authApi, authStorage } from '../api/client';
import type { User } from '../api/types';

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authStorage.load()?.user ?? null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      async login(email, password) {
        const auth = await authApi.login({ email, password });
        authStorage.save(auth);
        setUser(auth.user);
      },
      async register(input) {
        await authApi.register(input);
        // Connexion automatique après inscription.
        const auth = await authApi.login({ email: input.email, password: input.password });
        authStorage.save(auth);
        setUser(auth.user);
      },
      logout() {
        authStorage.clear();
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  }
  return ctx;
}
