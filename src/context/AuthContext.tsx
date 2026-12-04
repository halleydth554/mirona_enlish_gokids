import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface Ctx {
  session: Session | null; profile: Profile | null; loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  enterAsStudent: (name: string, className: string) => Promise<string | null>;
  signUp: (name: string, email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}
const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setProfile((data as Profile) ?? null));
  }, [session?.user.id]);

  const value: Ctx = {
    session, profile, loading,
    signIn: async (email, password) => (await supabase.auth.signInWithPassword({ email, password })).error?.message ?? null,
    enterAsStudent: async (name, className) => (await supabase.auth.signInAnonymously({
      options: { data: { full_name: name, class_name: className } },
    })).error?.message ?? null,
    signUp: async (name, email, password) =>
      (await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })).error?.message ?? null,
    signOut: async () => { await supabase.auth.signOut(); },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
