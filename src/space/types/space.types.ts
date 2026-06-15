import { Space, SpaceRole } from '@prisma/client';

export type SpaceData = Pick<
  Space,
  'id' | 'name' | 'description' | 'type' | 'createdAt'
>;

export interface SpaceWithRole extends SpaceData {
  role: SpaceRole;
}

export interface SpaceMember {
  id: string;
  role: SpaceRole;
  user: {
    id: string;
    name: string;
    email: string;
  };
}
