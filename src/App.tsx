import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './firebase';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import Learn from './pages/Learn';
import Interview from './pages/Interview';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Contact from './pages/Contact';
import Logout from './pages/Logout';
import { AlertCircle } from 'lucide-react';

// Error Boundary
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper text-ink flex flex-col items-center justify-center p-6 text-center">
          <AlertCircle size={64} className="text-danger mb-6" />
          <h1 className="text-3xl font-bold mb-4">Something went wrong</h1>
          <p className="text-muted max-w-md mb-8">
            {this.state.error?.message || "An unexpected error occurred. Please refresh the page."}
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-ink text-paper font-bold rounded-xl hover:bg-accent transition-colors"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return (this as any).props.children;
  }
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const [user, loading] = useAuthState(auth);
  
  if (loading) return <div className="min-h-screen bg-paper flex items-center justify-center text-ink">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/editor/:id" element={<PrivateRoute><Editor /></PrivateRoute>} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
