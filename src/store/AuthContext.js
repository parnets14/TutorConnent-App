import { createContext, useContext } from 'react';

// Shared auth state. `refreshAuth` re-reads storage so screens can update
// the app right after login, register or logout.
export const AuthContext = createContext({
  isGuest: true,
  isLoggedIn: false,
  user: null,
  refreshAuth: async () => {},
});

export const useAuth = () => useContext(AuthContext);
