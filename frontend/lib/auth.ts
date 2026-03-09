const TOKEN_KEY = 'shopSphere_token';
const USER_KEY = 'shopSphere_user';

// ===== LocalStorage Functions (Backup) =====

export const setToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    console.log('✅ Token saved to localStorage');
    console.log('🔍 To view token: Open DevTools → Application → Local Storage');
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const removeToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    console.log('🗑️ Token removed from localStorage');
  }
};

export const setUser = (user: any): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const getUser = (): any | null => {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  }
  return null;
};

export const removeUser = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(USER_KEY);
  }
};

export const clearAuth = (): void => {
  removeToken();
  removeUser();
};

// ===== Cookie Functions =====

// Set token in cookies (HttpOnly flag is handled by backend)
export const setTokenCookie = (token: string, expiryDays: number = 7): void => {
  if (typeof window !== 'undefined') {
    const date = new Date();
    date.setTime(date.getTime() + expiryDays * 24 * 60 * 60 * 1000);
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${TOKEN_KEY}=${token}; ${expires}; path=/; SameSite=Lax`;
    console.log('🍪 Token saved to cookies');
  }
};

// Get token from cookies
export const getTokenCookie = (): string | null => {
  if (typeof window !== 'undefined') {
    const name = TOKEN_KEY + '=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const cookieArray = decodedCookie.split(';');
    
    for (let cookie of cookieArray) {
      cookie = cookie.trim();
      if (cookie.indexOf(name) === 0) {
        return cookie.substring(name.length, cookie.length);
      }
    }
  }
  return null;
};

// Remove token from cookies
export const removeTokenCookie = (): void => {
  if (typeof window !== 'undefined') {
    document.cookie = `${TOKEN_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
    console.log('🗑️ Token removed from cookies');
  }
};

// Set user data in cookies
export const setUserCookie = (user: any, expiryDays: number = 7): void => {
  if (typeof window !== 'undefined') {
    const date = new Date();
    date.setTime(date.getTime() + expiryDays * 24 * 60 * 60 * 1000);
    const expires = `expires=${date.toUTCString()}`;
    const userJson = encodeURIComponent(JSON.stringify(user));
    document.cookie = `${USER_KEY}=${userJson}; ${expires}; path=/; SameSite=Lax`;
    console.log('🍪 User data saved to cookies');
  }
};

// Get user data from cookies
export const getUserCookie = (): any | null => {
  if (typeof window !== 'undefined') {
    const name = USER_KEY + '=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const cookieArray = decodedCookie.split(';');
    
    for (let cookie of cookieArray) {
      cookie = cookie.trim();
      if (cookie.indexOf(name) === 0) {
        const userJson = cookie.substring(name.length, cookie.length);
        try {
          return JSON.parse(userJson);
        } catch (e) {
          return null;
        }
      }
    }
  }
  return null;
};

// Remove user from cookies
export const removeUserCookie = (): void => {
  if (typeof window !== 'undefined') {
    document.cookie = `${USER_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
    console.log('🗑️ User data removed from cookies');
  }
};

// Clear all auth cookies and localStorage
export const clearAuthCookies = (): void => {
  removeTokenCookie();
  removeUserCookie();
  console.log('🗑️ All auth cookies cleared');
};

// Decode JWT token (simple base64 decode - for viewing payload only)
export const decodeToken = (token: string): any => {
  try {
    const payload = token.split('.')[1];
    const decoded = atob(payload);
    const parsed = JSON.parse(decoded);
    console.log('🔓 Decoded Token Payload:', parsed);
    return parsed;
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

// Check if token is expired
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};