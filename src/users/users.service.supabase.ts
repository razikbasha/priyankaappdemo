import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private supabase: SupabaseService) {}

  async findByMobile(mobile: string) {
    const { data, error } = await this.supabase.from('users').select('*').eq('mobile', mobile).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  }

  async findById(id: string) {
    const { data, error } = await this.supabase.from('users').select('*').eq('id', id).limit(1).maybeSingle();
    if (error) throw error;
    return data;
  }

  async create(dto: { fullName: string; mobile: string; password?: string; role?: string }) {
    const payload: any = {
      full_name: dto.fullName,
      mobile: dto.mobile,
      role: dto.role ?? 'FARMER',
    };
    if (dto.password) {
      const hashed = await bcrypt.hash(dto.password, 10);
      payload.password_hash = hashed;
    }
    const { data, error } = await this.supabase.from('users').insert(payload).select().single();
    if (error) throw error;
    // Optionally create farmer profile if role=FARMER
    if (data.role === 'FARMER') {
      await this.supabase.from('farmer_profiles').insert({ user_id: data.id, status: 'PENDING' });
    }
    return data;
  }

  async listAll() {
    const { data, error } = await this.supabase.from('users').select('id, mobile, full_name, role, created_at');
    if (error) throw error;
    return data;
  }
}