import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class PondsService {
  constructor(private supabase: SupabaseService) {}

  async create(ownerProfileId: string, payload: Partial<any>) {
    const { data, error } = await this.supabase.from('ponds').insert({
      owner_id: ownerProfileId,
      name: payload.name,
      type: payload.type,
      boundary_geojson: payload.boundaryGeoJson ?? null,
      area_sq_meters: payload.areaSqMeters ?? null,
    }).select().single();
    if (error) throw error;
    return data;
  }

  async listByFarmer(farmerId: string) {
    const { data, error } = await this.supabase.from('ponds').select('*').eq('owner_id', farmerId);
    if (error) throw error;
    return data;
  }

  async get(pondId: string) {
    const { data, error } = await this.supabase.from('ponds').select('*').eq('id', pondId).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  }
}