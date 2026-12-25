import 'express-session';

declare module 'express-session' {
  interface SessionData {
    userId: number;
    username: string;
    role: 'user' | 'recycler' | 'admin';
    profileId?: number;
  }
}

export interface AuthUser {
  id: number;
  username: string;
  role: 'user' | 'recycler' | 'admin';
  isActive: boolean;
  profile?: any;
}

