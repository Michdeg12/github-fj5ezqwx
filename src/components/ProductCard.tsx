import { Product } from '@/types';
import { ShoppingCart, Camera } from 'lucide-react';
import { Link } from 'wouter';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuthStore();
  const { addItem } = useCartStore();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in to add items to cart');
      return;
    }

    setIsAdding(true);
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .upsert(
          {
            user_id: user.id,
            product_id: product.id,
            quantity: 1,
          },
          {
            onConflict: 'user_id,product_id',
          }
        )
        .select('*, product:products(*)')
        .single();

      if (error) throw error;

      addItem(data);
      alert('Added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Link href={`/product/${product.id}`}>
      <a className="group block bg-white rounded-lg shadow-sm hover:shadow-md transition-all overflow-hidden border border-gray-200">
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.is_featured && (
            <div className="absolute top-2 left-2 bg-primary-600 text-white px-2 py-1 rounded text-xs font-semibold">
              Featured
            </div>
          )}
          {!product.has_real_photo && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
              <Camera className="w-3 h-3" />
              Real photo on request
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          <p className="text-sm text-gray-600 line-clamp-2 mb-3">{product.description}</p>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900">${product.price.toFixed(2)}</p>
              {product.stock_quantity > 0 ? (
                <p className="text-xs text-green-600">In Stock</p>
              ) : (
                <p className="text-xs text-red-600">Out of Stock</p>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isAdding || product.stock_quantity === 0}
              className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        </div>
      </a>
    </Link>
  );
}
