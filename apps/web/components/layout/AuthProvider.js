'use client';

import { createContext, Fragment, useContext, useEffect, useState } from 'react';
import { activateAccount, deactivateAccount, getActiveAccount } from '@fitflow/core';
import { endSession, getSupabase, hasStoredSession, isCloudEnabled, SESSION_KEY } from '@/lib/supabase';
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

    // Offline it takes a while to learn that an expired session cannot be renewed.
    // The account's data is on screen meanwhile, so the sign-out button has to be too.
    const account = getActiveAccount();
    if (account) show({ id: account });

    // A session that is no longer stored was ended while this answer was on its way.
    const showSession = (session) => {
      if (hasStoredSession()) show(session.user);
    };

    // An error means the session could not be checked, not that the user signed out.
    supabase.auth.getSession().then(({ data, error }) => {
      if (data?.session) showSession(data.session);
      else if (!error) show(null);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) showSession(session);
      else if (event === 'SIGNED_OUT') show(null);
    });

    // Another tab signed out, see endSession.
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
    // Only the id is known until the session is confirmed; syncing has to wait for that.
    if (!user?.email) return;
    const sync = () => fullSync(user.id).then(() => setSyncVersion((v) => v + 1));
    sync();
    window.addEventListener('online', sync);
    return () => window.removeEventListener('online', sync);
  }, [user]);

  const signOut = async () => {
    if (!isCloudEnabled) return;
    endSession();
    show(null);
  };

  return (
    <AuthContext.Provider value={{ user, isCloudEnabled, syncVersion, signOut }}>
      <Fragment key={accountVersion}>{children}</Fragment>
    </AuthContext.Provider>
  );
}
