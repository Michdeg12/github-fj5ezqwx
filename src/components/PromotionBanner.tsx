import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Promotion } from '@/types';
import { Tag } from 'lucide-react';

export default function PromotionBanner() {
  const { data: promotion } = useQuery({
    queryKey: ['active-promotion'],
    queryFn: async () => {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('promotions')
        .select('*')
        .eq('is_active', true)
        .lte('start_date', now)
        .gte('end_date', now)
        .maybeSingle();
      if (error) throw error;
      return data as Promotion | null;
    },
  });

  if (!promotion) return null;

  const endDate = new Date(promotion.end_date);
  const today = new Date();
  const daysRemaining = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-center gap-3">
          <Tag className="w-5 h-5" />
          <p className="text-center font-semibold">
            {promotion.name} - {promotion.discount_percentage}% OFF! Only {daysRemaining} days left!
          </p>
        </div>
      </div>
    </div>
  );
}
