import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import CategoryNav from '@/components/CategoryNav';

export default function CategoryPage() {
  const [, params] = useRoute('/category/:slug');

  const { data: category } = useQuery({
    queryKey: ['category', params?.slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', params?.slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!params?.slug,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products', category?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('category_id', category!.id)
        .eq('status', 'approved')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Product[];
    },
    enabled: !!category?.id,
  });

  return (
    <div>
      <CategoryNav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{category?.name}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>
    </div>
  );
}
