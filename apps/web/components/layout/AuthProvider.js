'use client';

import { createContext, Fragment, useContext, useEffect, useState } from 'react';
import { activateAccount, deactivateAccount } from '@fitflow/core';
import { getSupabase, isCloudEnabled } from '@/lib/supabase';
import { enableCloudSync, fullSync } from '@/utils/cloudSync';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  return (
    context || {
      user: null,
      isCloudEnabled: false,
      syncVersion: 0,
      signOut: async () => {},
    }
  );
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Bumped when another account's data is shown, to rebuild the page from scratch:
  // nothing of the previous user may stay on screen.
  const [accountVersion, setAccountVersion] = useState(0);
  // Bumped after each sync so pages can re-read what it brought in.
  const [syncVersion, setSyncVersion] = useState(0);

  useEffect(() => {
    if (!isCloudEnabled) return;
    const supabase = getSupabase();

    const show = (nextUser) => {
      const changed = nextUser ? activateAccount(nextUser.id) : deactivateAccount();
      enableCloudSync(nextUser?.id || null);
      if (changed) setAccountVersion((v) => v + 1);
      setUser(nextUser);
    };

    // Offline, an expired session cannot be renewed and comes back empty with an
    // error. That is not a sign-out, so the account's data stays visible.
    supabase.auth.getSession().then(({ data, error }) => {
      if (data?.session) show(data.session.user);
      else if (!error) show(null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) show(session.user);
      else if (event === 'SIGNED_OUT') show(null);
    });

    return () => subscription?.subscription?.unsubscribe();
  }, []);

  // Sync on sign-in, and again when the connection returns to send offline changes.
  useEffect(() => {
    if (!user) return;
    const sync = () => fullSync(user.id).then(() => setSyncVersion((v) => v + 1));
    sync();
    window.addEventListener('online', sync);
    return () => window.removeEventListener('online', sync);
  }, [user]);

  const signOut = async () => {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
  };

  return (
    <AuthContext.Provider value={{ user, isCloudEnabled, syncVersion, signOut }}>
      <Fragment key={accountVersion}>{children}</Fragment>
    </AuthContext.Provider>
  );
}
