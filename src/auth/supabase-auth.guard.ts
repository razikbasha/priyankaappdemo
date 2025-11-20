import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { Request } from 'express';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const authHeader = req.headers['authorization'] || '';
    const token = (typeof authHeader === 'string' && authHeader.startsWith('Bearer '))
      ? authHeader.slice(7)
      : null;

    if (!token) throw new UnauthorizedException('Missing Bearer token');

    try {
      const user = await this.supabase.verifyAccessToken(token);
      if (!user) throw new UnauthorizedException('Invalid token');
      // attach minimal user info to request
      (req as any).user = {
        id: user.id,
        email: (user.email as string) ?? null,
        user_metadata: user.user_metadata ?? {},
      };
      return true;
    } catch (err) {
      throw new UnauthorizedException('Invalid Supabase token');
    }
  }
}