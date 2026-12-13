export const AUTH_SESSION_KEY = "chat_session_auth";
export const AUTH_USER_KEY = "AUTH_KEY_USER_NAME";
export const AUTH_CODE_KEY = "AUTH_KEY_RELOGIN_CODE";
export const EXPIRE_SESSION_KEY = 2 * 60 * 60 * 1000;

export interface AuthSession {
    user: string;
    code: string;
    firstDisconnectAt: number | null;
}
const isAuthSession = (value: unknown): value is AuthSession => {
    if (typeof value !== "object" || value === null) return false;
    const session = value as Partial<AuthSession>;
    return typeof session.user === "string"
        && session.user.length > 0
        && typeof session.code === "string"
        && session.code.length > 0
        && (session.firstDisconnectAt === null || (typeof session.firstDisconnectAt === "number" && Number.isFinite(session.firstDisconnectAt)));
};
const removeSession = (): void => {
    sessionStorage.removeItem(AUTH_USER_KEY);
    sessionStorage.removeItem(AUTH_CODE_KEY);
};
export const saveAuthSession = (user: string, code: string): void => {
    const session: AuthSession = {user, code, firstDisconnectAt: null};
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    removeSession();
};
export const getAuthSession = (): AuthSession | null => {
    const storedSession = localStorage.getItem(AUTH_SESSION_KEY);
    if (storedSession !== null) {
        try {
            const parsed: unknown = JSON.parse(storedSession);
            if (isAuthSession(parsed)) return parsed;
        } catch {
            //
        }
        localStorage.removeItem(AUTH_SESSION_KEY);
    }
    const user = sessionStorage.getItem(AUTH_USER_KEY);
    const code = sessionStorage.getItem(AUTH_CODE_KEY);
    if (user && code) {
        saveAuthSession(user, code);
        return {user, code, firstDisconnectAt: null};
    }
    removeSession();
    return null;
};
export const clearAuthSession = (): void => {
    localStorage.removeItem(AUTH_SESSION_KEY);
    removeSession();
};
export const markAuthSessionDisconnected = (): void => {
    const session = getAuthSession();
    if (!session || session.firstDisconnectAt !== null) return;
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({...session,
        firstDisconnectAt: Date.now(),
    }));
};
export const isAuthSessionExpired = (session: AuthSession, now = Date.now()): boolean =>
    session.firstDisconnectAt !== null
    && now - session.firstDisconnectAt >= EXPIRE_SESSION_KEY;
