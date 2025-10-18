import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Category } from '@/types';
import { Link } from 'wouter';
import {
  Smartphone,
  Gamepad2,
  Watch,
  Headphones,
  Laptop,
  Camera,
} from 'lucide-react';

const iconMap: Record<string, any> = {
  smartphone: Smartphone,
  gamepad2: Gamepad2,
  watch: Watch,
  headphones: Headphones,
  laptop: Laptop,
  camera: Camera,
};

export default function CategoryNav() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('display_order');
      if (error) throw error;
      return data as Category[];
    },
  });

  if (isLoading) {
    return (
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-6 py-4 overflow-x-auto">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 w-24 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-6 py-4 overflow-x-auto scrollbar-hide">
          {categories.map((category) => {
            const Icon = iconMap[category.icon] || Smartphone;
            return (
              <Link key={category.id} href={`/category/${category.slug}`}>
                <a className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors whitespace-nowrap group">
                  <Icon className="w-5 h-5 text-gray-600 group-hover:text-primary-600" />
                  <span className="font-medium text-gray-700 group-hover:text-primary-600">
                    {category.name}
                  </span>
                </a>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
