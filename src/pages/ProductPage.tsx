import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { ShoppingCart, Camera } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import CategoryNav from '@/components/CategoryNav';

export default function ProductPage() {
  const [, params] = useRoute('/product/:id');
  const { user } = useAuthStore();

  const { data: product } = useQuery({
    queryKey: ['product', params?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('id', params?.id)
        .maybeSingle();
      if (error) throw error;
      return data as Product;
    },
    enabled: !!params?.id,
  });

  const handleAddToCart = async () => {
    if (!user) {
      alert('Please sign in to add items to cart');
      return;
    }

    try {
      const { error } = await supabase.from('cart_items').upsert(
        {
          user_id: user.id,
          product_id: product!.id,
          quantity: 1,
        },
        {
          onConflict: 'user_id,product_id',
        }
      );

      if (error) throw error;
      alert('Added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    }
  };

  if (!product) return <div>Loading...</div>;

  return (
    <div>
      <CategoryNav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {!product.has_real_photo && (
              <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-2 rounded text-sm font-semibold flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Real photo available on request
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
            <p className="text-4xl font-bold text-primary-600 mb-6">
              ${product.price.toFixed(2)}
            </p>

            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-2">Description</h2>
              <p className="text-gray-700">{product.description}</p>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-600">
                Category: <span className="font-semibold">{product.category?.name}</span>
              </p>
              <p className="text-sm text-gray-600">
                Stock:{' '}
                {product.stock_quantity > 0 ? (
                  <span className="text-green-600 font-semibold">In Stock</span>
                ) : (
                  <span className="text-red-600 font-semibold">Out of Stock</span>
                )}
              </p>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock_quantity === 0}
              className="w-full py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
