import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class FarmersService {
  constructor(private supabase: SupabaseService) {}

  async listPending() {
    const { data, error } = await this.supabase.from('farmer_profiles').select('*, users:user_id(id, mobile, full_name)').eq('status', 'PENDING');
    if (error) throw error;
    return data;
  }

  async findById(id: string) {
    const { data, error } = await this.supabase.from('farmer_profiles').select('*').eq('id', id).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  }

  async approveAndAssignTechnician(farmerId: string, technicianId: string) {
    const { data, error } = await this.supabase.from('farmer_profiles').update({ status: 'APPROVED', assigned_technician_id: technicianId }).eq('id', farmerId).select().single();
    if (error) throw error;
    return data;
  }

  async reject(farmerId: string) {
    const { data, error } = await this.supabase.from('farmer_profiles').update({ status: 'REJECTED' }).eq('id', farmerId).select().single();
    if (error) throw error;
    return data;
  }

  async updateLocation(farmerId: string, lat: number, lng: number, address?: string) {
    const { data, error } = await this.supabase.from('farmer_profiles').update({ lat, lng, address }).eq('id', farmerId).select().single();
    if (error) throw error;
    return data;
  }
}