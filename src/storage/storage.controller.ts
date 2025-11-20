import { Controller, Post, UploadedFile, UseGuards, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SupabaseService } from '../supabase/supabase.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { v4 as uuidv4 } from 'uuid';

@UseGuards(SupabaseAuthGuard)
@Controller('storage')
export class StorageController {
  constructor(private supabase: SupabaseService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File, @Body() body: { bucket?: string; path?: string }) {
    const bucket = body.bucket ?? 'public';
    const path = body.path ?? `uploads/${uuidv4()}-${file.originalname}`;
    // buffer to stream for supabase storage
    const { data, error } = await this.supabase.storage().from(bucket).upload(path, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    } as any);
    if (error) throw error;
    // return public URL (signed or public)
    const { data: urlData } = this.supabase.storage().from(bucket).getPublicUrl(path);
    return { key: data?.path ?? path, url: urlData.publicUrl };
  }
}