import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export const KEY_USER_NAME = "AUTH_KEY_USER_NAME";
export const KEY_RELOGIN_CODE = "AUTH_KEY_RELOGIN_CODE";

type RegistrationStatus = 'idle' | 'pending' | 'succeeded' | 'failed';

interface AuthState {
    userName: string | null;
    reLoginCode: string | null;
    registrationStatus: RegistrationStatus;
    registrationMessage: string | null;
}

const authStateInit: AuthState = {
    userName: sessionStorage.getItem(KEY_USER_NAME),
    reLoginCode: sessionStorage.getItem(KEY_RELOGIN_CODE),
    registrationStatus: 'idle',
    registrationMessage: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState: authStateInit,
    reducers: {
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