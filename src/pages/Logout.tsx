import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../firebase';
import Layout from '../components/Layout';
import { Loader2 } from 'lucide-react';

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    const performLogout = async () => {
      try {
        await logout();
      } catch (error) {
        console.error('Failed to logout', error);
      } finally {
        navigate('/');
      }
    };

    performLogout();
  }, [navigate]);

  return (
    <Layout>
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-12 h-12 text-accent animate-spin mb-6" />
        <h1 className="text-3xl font-black mb-2 tracking-tight">Logging you out...</h1>
        <p className="text-muted">Please wait while we secure your session.</p>
      </div>
    </Layout>
  );
}
