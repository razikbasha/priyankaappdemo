import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class PondDataService {
  constructor(private supabase: SupabaseService) {}

  async log(pondId: string, payload: Partial<any>) {
    const { data, error } = await this.supabase.from('pond_data').insert({
      pond_id: pondId,
      ph: payload.pH ?? null,
      dissolved_oxygen: payload.dissolvedOxygen ?? null,
      temperature: payload.temperature ?? null,
      extras: payload.extras ?? null,
    }).select().single();
    if (error) throw error;
    return data;
  }

  async getTrend(pondId: string, limit = 100) {
    const { data, error } = await this.supabase.from('pond_data').select('*').eq('pond_id', pondId).order('created_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return data;
  }
}