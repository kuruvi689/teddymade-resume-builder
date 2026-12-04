import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { completeRedirectSignIn, describeAuthError, signInWithGoogle } from '../firebase';

interface Options {
  /** Finish a redirect-based sign-in when the page loads (mount once per page, e.g. in the navbar). */
  handleRedirect?: boolean;
}

export function useGoogleSignIn({ handleRedirect = false }: Options = {}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!handleRedirect) return;
    let cancelled = false;
    completeRedirectSignIn()
      .then(signedIn => { if (!cancelled && signedIn) navigate('/dashboard'); })
      .catch(err => { if (!cancelled) setError(describeAuthError(err) || null); });
    return () => { cancelled = true; };
  }, [handleRedirect, navigate]);

  const signIn = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) navigate('/dashboard');
    } catch (err) {
      setError(describeAuthError(err) || null);
    } finally {
      setBusy(false);
    }
  }, [navigate]);

  return { signIn, busy, error, clearError: () => setError(null) };
}
