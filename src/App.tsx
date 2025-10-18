import { useEffect } from 'react';
import { Route, Switch } from 'wouter';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import HomePage from '@/pages/HomePage';
import CategoryPage from '@/pages/CategoryPage';
import ProductPage from '@/pages/ProductPage';
import UserDashboard from '@/pages/UserDashboard';
import SellerDashboard from '@/pages/SellerDashboard';
import Header from '@/components/Header';

function App() {
  const { setUser, setIsLoading } = useAuthStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [setUser, setIsLoading]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/category/:slug" component={CategoryPage} />
        <Route path="/product/:id" component={ProductPage} />
        <Route path="/dashboard" component={UserDashboard} />
        <Route path="/seller/dashboard" component={SellerDashboard} />
        <Route>404 - Page Not Found</Route>
      </Switch>
    </div>
  );
}

export default App;
