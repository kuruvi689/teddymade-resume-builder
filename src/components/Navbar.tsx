import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LogIn, LogOut, Sparkles, User } from "lucide-react";
import { auth } from "../firebase";
import { useGoogleSignIn } from "../hooks/useGoogleSignIn";
import { useAuthState } from "react-firebase-hooks/auth";
import { AISettingsModal } from "./AISettingsModal";

interface NavItem {
  label: string;
  path: string;
  protectedRoute?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", path: "/" },
  { label: "Interview", path: "/interview" },
  { label: "Learn", path: "/learn" },
  { label: "Dashboard", path: "/dashboard", protectedRoute: true },
];

const Navbar: React.FC = () => {
  const [user] = useAuthState(auth);
  const [showAIInfo, setShowAIInfo] = useState(false);
  const location = useLocation();
  const { signIn, busy, error, clearError } = useGoogleSignIn({ handleRedirect: true });

  const items = NAV_ITEMS.filter(item => !item.protectedRoute || user);

  const linkClass = (path: string) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
      location.pathname === path ? "bg-ink text-paper" : "text-muted hover:text-ink hover:bg-sunken"
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur border-b border-line">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" aria-label="Teddymade home">
            <img src="/logo.jpg" alt="" className="w-10 h-10 rounded-xl object-cover ring-1 ring-line" />
            <span className="font-extrabold text-xl tracking-tight">Teddymade</span>
          </Link>

          <nav aria-label="Main" className="hidden md:flex items-center gap-1">
            {items.map(item => (
              <Link key={item.path} to={item.path} className={linkClass(item.path)} aria-current={location.pathname === item.path ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAIInfo(true)}
              className="flex items-center gap-2 h-11 px-3 rounded-xl border border-line bg-surface text-sm font-semibold hover:bg-sunken transition-colors"
              aria-label="How the free AI works"
            >
              <Sparkles className="w-4 h-4 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">Free AI</span>
            </button>

            {user ? (
              <div className="flex items-center gap-1">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-9 h-9 rounded-full border border-line" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-sunken flex items-center justify-center" aria-hidden="true">
                    <User className="w-4 h-4" />
                  </div>
                )}
                <Link
                  to="/logout"
                  className="h-11 w-11 flex items-center justify-center rounded-xl text-muted hover:text-danger hover:bg-sunken transition-colors"
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <button
                onClick={signIn}
                disabled={busy}
                className="h-11 px-4 rounded-xl bg-ink text-paper text-sm font-bold flex items-center gap-2 hover:bg-accent transition-colors disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                {busy ? 'Signing in' : 'Sign in'}
              </button>
            )}
          </div>
        </div>

        <nav aria-label="Main mobile" className="md:hidden border-t border-line px-4 py-2 flex gap-1 overflow-x-auto no-scrollbar">
          {items.map(item => (
            <Link key={item.path} to={item.path} className={linkClass(item.path)}>
              {item.label}
            </Link>
          ))}
        </nav>
        {error && (
          <div role="alert" className="bg-danger-soft border-t border-danger/30 text-danger text-sm font-medium px-4 py-2.5 flex items-start justify-between gap-3">
            <span className="mx-auto max-w-6xl w-full">{error}</span>
            <button onClick={clearError} className="shrink-0 font-bold underline" aria-label="Dismiss sign-in error">Dismiss</button>
          </div>
        )}
      </header>
      <AISettingsModal isOpen={showAIInfo} onClose={() => setShowAIInfo(false)} />
    </>
  );
};

export default Navbar;
