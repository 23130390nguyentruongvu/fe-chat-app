import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export const KEY_USER_NAME = "AUTH_KEY_USER_NAME";
export const KEY_RELOGIN_CODE = "AUTH_KEY_RELOGIN_CODE";

type RegistrationStatus = 'idle' | 'pending' | 'succeeded' | 'failed';

interface AuthState {
    userName: string | null;
    reLoginCode: string | null;
    status: 'idle' | 'loading' | 'restoring' | 'authenticated';
    error: string | null;
    registrationStatus: RegistrationStatus;
    registrationMessage: string | null;
}

const savedUserName = sessionStorage.getItem(KEY_USER_NAME);
const savedReLoginCode = sessionStorage.getItem(KEY_RELOGIN_CODE);

const authStateInit: AuthState = {
    userName: savedUserName,
    reLoginCode: savedReLoginCode,
    status: savedUserName && savedReLoginCode ? 'restoring' : 'idle',
    error: null,
    userName: sessionStorage.getItem(KEY_USER_NAME),
    reLoginCode: sessionStorage.getItem(KEY_RELOGIN_CODE),
    registrationStatus: 'idle',
    registrationMessage: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState: authStateInit,
    reducers: {
        loginStarted(state, action: PayloadAction<string>) {
            state.userName = action.payload;
            state.status = 'loading';
            state.error = null;
        },
        reLoginStarted(state) {
            state.status = 'restoring';
            state.error = null;
        },
        authSucceeded(state, action: PayloadAction<{userName: string; reLoginCode: string}>) {
            state.userName = action.payload.userName;
            state.reLoginCode = action.payload.reLoginCode;
            state.status = 'authenticated';
            state.error = null;
        },
        authFailed(state, action: PayloadAction<string>) {
            state.userName = null;
            state.reLoginCode = null;
            state.status = 'idle';
            state.error = action.payload;
        },
    }
});

export const {loginStarted, reLoginStarted, authSucceeded, authFailed} = authSlice.actions;
        registrationStarted(state) {
            state.registrationStatus = 'pending';
            state.registrationMessage = null;
        },
        registrationSucceeded(state, action: PayloadAction<string>) {
            state.registrationStatus = 'succeeded';
            state.registrationMessage = action.payload;
        },
        registrationFailed(state, action: PayloadAction<string>) {
            state.registrationStatus = 'failed';
            state.registrationMessage = action.payload;
        },
        clearRegistrationMessage(state) {
            if (state.registrationStatus !== 'pending') {
                state.registrationStatus = 'idle';
                state.registrationMessage = null;
            }
        },
    }
});

export const {
    registrationStarted,
    registrationSucceeded,
    registrationFailed,
    clearRegistrationMessage,
} = authSlice.actions;
export const authSliceReducer = authSlice.reducer;