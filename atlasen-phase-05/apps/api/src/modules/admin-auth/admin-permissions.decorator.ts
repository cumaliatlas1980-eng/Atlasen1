import { SetMetadata } from '@nestjs/common';

export const ADMIN_PERMISSIONS_METADATA = 'atlasen:admin-permissions';
export const RequireAdminPermissions = (...permissions: string[]) =>
  SetMetadata(ADMIN_PERMISSIONS_METADATA, permissions);
