import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class VisitsService {
  constructor(private supabase: SupabaseService) {}

  async create(farmerId: string, pondId: string, payload: Partial<any>) {
    const { data, error } = await this.supabase.from('visit_reports').insert({
      farmer_id: farmerId,
      pond_id: pondId,
      water_parameters: payload.waterParameters ?? null,
      fcr: payload.fcr ?? null,
      notes: payload.notes ?? null,
      attachments: payload.attachments ?? null,
    }).select().single();
    if (error) throw error;
    return data;
  }

  async listByFarmer(farmerId: string) {
    const { data, error } = await this.supabase.from('visit_reports').select('*').eq('farmer_id', farmerId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
}