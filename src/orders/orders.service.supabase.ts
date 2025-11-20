import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class OrdersService {
  constructor(private supabase: SupabaseService) {}

  async place(farmerId: string, items: any[], desiredDeliveryDate?: string) {
    const { data, error } = await this.supabase.from('orders').insert({
      farmer_id: farmerId,
      items,
      desired_delivery_date: desiredDeliveryDate ?? null,
    }).select().single();
    if (error) throw error;
    return data;
  }

  async listByFarmer(farmerId: string) {
    const { data, error } = await this.supabase.from('orders').select('*').eq('farmer_id', farmerId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async get(id: string) {
    const { data, error } = await this.supabase.from('orders').select('*').eq('id', id).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  }
}