/**
 * Swappable auth boundary.
 *
 * MVP uses email magic links plus optional local demo sign-in.
 * Later this can be replaced with org SSO (Entra ID, Google Workspace, etc.)
 * without changing guild pages: they only call getCurrentUser().
 */
export type AuthIdentity = {
  userId: string;
  email: string;
  name: string;
};

export const SESSION_COOKIE = "guild_session";
export const SESSION_DAYS = 14;
export const MAGIC_LINK_MINUTES = 20;
