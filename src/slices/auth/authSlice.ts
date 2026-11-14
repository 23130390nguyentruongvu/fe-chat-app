import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export const KEY_USER_NAME = "AUTH_KEY_USER_NAME";
export const KEY_RELOGIN_CODE = "AUTH_KEY_RELOGIN_CODE";

export const AUTH_STATUS = {
    IDLE: 'idle',
    LOADING: 'loading',
    RESTORING: 'restoring',
    AUTHENTICATED: 'authenticated',
} as const;

export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS];

interface AuthState {
    userName: string | null;
    reLoginCode: string | null;
    status: AuthStatus;
    error: string | null;
}

const savedUserName = sessionStorage.getItem(KEY_USER_NAME);
const savedReLoginCode = sessionStorage.getItem(KEY_RELOGIN_CODE);

const authStateInit: AuthState = {
    userName: savedUserName,
    reLoginCode: savedReLoginCode,
    status: savedUserName && savedReLoginCode ? AUTH_STATUS.RESTORING : AUTH_STATUS.IDLE,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState: authStateInit,
    reducers: {
        loginStarted(state, action: PayloadAction<string>) {
            state.userName = action.payload;
            state.status = AUTH_STATUS.LOADING;
            state.error = null;
        },
        reLoginStarted(state) {
            state.status = AUTH_STATUS.RESTORING;
            state.error = null;
        },
        authSucceeded(state, action: PayloadAction<{userName: string; reLoginCode: string}>) {
            state.userName = action.payload.userName;
            state.reLoginCode = action.payload.reLoginCode;
            state.status = AUTH_STATUS.AUTHENTICATED;
            state.error = null;
        },
        authFailed(state, action: PayloadAction<string>) {
            state.userName = null;
            state.reLoginCode = null;
            state.status = AUTH_STATUS.IDLE;
            state.error = action.payload;
        },
    }
});

export const {loginStarted, reLoginStarted, authSucceeded, authFailed} = authSlice.actions;
export const authSliceReducer = authSlice.reducer;