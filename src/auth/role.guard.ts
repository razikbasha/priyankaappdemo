import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { Request } from 'express';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService, private readonly allowedRoles: string[] = []) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const userInReq = (req as any).user;
    if (!userInReq) {
      // If SupabaseAuthGuard was not applied, try to resolve user id from token (best-effort)
      throw new ForbiddenException('Missing authenticated user');
    }

    const supabaseUserId = userInReq.id;
    // Attempt to read role from user_metadata.role first (if you store roles in Supabase Auth)
    const metadataRole = userInReq.user_metadata?.role;
    if (metadataRole && this.allowedRoles.includes(metadataRole)) return true;

    // Otherwise, look up role from users table (server-managed roles)
    const { data, error } = await this.supabase.from('users').select('role').eq('id', supabaseUserId).limit(1).maybeSingle();
    if (error) throw new ForbiddenException('Unable to verify role');
    const role = data?.role ?? null;
    if (!role || !this.allowedRoles.includes(role)) {
      throw new ForbiddenException('Insufficient role/permissions');
    }
    return true;
  }
}