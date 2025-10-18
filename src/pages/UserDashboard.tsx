import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { ProductRequest, Order } from '@/types';
import { Link, useLocation } from 'wouter';
import { ShoppingBag, LogOut, FileText } from 'lucide-react';

export default function UserDashboard() {
  const { user, setUser } = useAuthStore();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'orders' | 'requests'>('orders');
  const queryClient = useQueryClient();

  const [requestForm, setRequestForm] = useState({
    product_name: '',
    description: '',
    desired_quantity: 1,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*, product:products(*))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });

  const { data: requests = [] } = useQuery({
    queryKey: ['product-requests', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('product_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as ProductRequest[];
    },
    enabled: !!user,
  });

  const createRequestMutation = useMutation({
    mutationFn: async (request: typeof requestForm) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('product_requests').insert({
        user_id: user.id,
        ...request,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-requests'] });
      setRequestForm({ product_name: '', description: '', desired_quantity: 1 });
      alert('Product request submitted successfully!');
    },
  });

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setLocation('/');
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please sign in to access your dashboard</p>
          <Link href="/">
            <a className="text-primary-600 hover:text-primary-700 font-semibold">
              Return to Home
            </a>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
          <p className="text-gray-600 mt-1">{user.email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-2">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'orders'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            Orders
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'requests'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <FileText className="w-5 h-5" />
            Product Requests
          </button>
        </div>

        <div className="md:col-span-3">
          {activeTab === 'orders' && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">My Orders</h2>
              {orders.length === 0 ? (
                <p className="text-gray-600">No orders yet</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold">Order #{order.id.slice(0, 8)}</span>
                        <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">
                        Total: ${order.total_amount.toFixed(2)}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Request a Product</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createRequestMutation.mutate(requestForm);
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name
                    </label>
                    <input
                      type="text"
                      value={requestForm.product_name}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, product_name: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={requestForm.description}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, description: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Desired Quantity
                    </label>
                    <input
                      type="number"
                      value={requestForm.desired_quantity}
                      onChange={(e) =>
                        setRequestForm({
                          ...requestForm,
                          desired_quantity: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      min="1"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={createRequestMutation.isPending}
                    className="w-full py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 transition-colors font-semibold"
                  >
                    Submit Request
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">My Requests</h2>
                {requests.length === 0 ? (
                  <p className="text-gray-600">No requests yet</p>
                ) : (
                  <div className="space-y-4">
                    {requests.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold">{request.product_name}</span>
                          <span
                            className={`px-3 py-1 rounded-full text-sm ${
                              request.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-700'
                                : request.status === 'processing'
                                ? 'bg-blue-100 text-blue-700'
                                : request.status === 'ready'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {request.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">{request.description}</p>
                        <p className="text-gray-600 text-sm mt-1">
                          Quantity: {request.desired_quantity}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
