import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  public client: SupabaseClient;

  onModuleInit() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      this.logger.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set. Check .env or repo secrets');
      throw new Error('Missing Supabase configuration');
    }
    this.client = createClient(url, key, {
      auth: {
        persistSession: false,
      },
    });
    this.logger.log('Supabase client initialized');
  }

  from(table: string) {
    return this.client.from(table);
  }

  storage() {
    return this.client.storage;
  }

  // Verify an access token (Supabase Auth JWT). Returns user or null.
  async verifyAccessToken(accessToken: string) {
    if (!accessToken) throw new Error('No access token provided');
    const { data, error } = await this.client.auth.getUser(accessToken);
    if (error) throw error;
    return data?.user ?? null;
  }
}