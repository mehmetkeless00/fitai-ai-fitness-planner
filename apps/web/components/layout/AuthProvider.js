'use client';

import { createContext, Fragment, useContext, useEffect, useState } from 'react';
import { activateAccount, deactivateAccount, getActiveAccount } from '@fitflow/core';
import { getSupabase, isCloudEnabled, SESSION_KEY } from '@/lib/supabase';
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

  const show = (nextUser) => {
    const changed = nextUser ? activateAccount(nextUser.id) : deactivateAccount();
    enableCloudSync(nextUser?.id || null);
    if (changed) setAccountVersion((v) => v + 1);
    setUser(nextUser);
  };

  useEffect(() => {
    if (!isCloudEnabled) return;
    const supabase = getSupabase();

    // Offline, an expired session cannot be renewed and comes back empty with an
    // error. That is not a sign-out: the account's data stays visible, and so does
    // the button to sign out.
    supabase.auth.getSession().then(({ data, error }) => {
      const account = getActiveAccount();
      if (data?.session) show(data.session.user);
      else if (!error) show(null);
      else if (account) show({ id: account });
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) show(session.user);
      else if (event === 'SIGNED_OUT') show(null);
    });

    // Another tab signed out without a connection: Supabase announces nothing then.
    const onStorage = (e) => {
      if (e.key === SESSION_KEY && !e.newValue) show(null);
    };
    window.addEventListener('storage', onStorage);

    return () => {
      subscription?.subscription?.unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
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
    if (!supabase) return;
    // Hidden before the request: offline it can take a while and then fails, and
    // Supabase keeps the session in that case.
    show(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      window.localStorage.removeItem(SESSION_KEY);
      show(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isCloudEnabled, syncVersion, signOut }}>
      <Fragment key={accountVersion}>{children}</Fragment>
    </AuthContext.Provider>
  );
}
