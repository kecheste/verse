export enum Role {
  Owner = 'owner',
  Admin = 'admin',
  Editor = 'editor',
  Viewer = 'viewer',
}

export const ROLE_HIERARCHY: Record<Role, number> = {
  [Role.Owner]: 4,
  [Role.Admin]: 3,
  [Role.Editor]: 2,
  [Role.Viewer]: 1,
};
