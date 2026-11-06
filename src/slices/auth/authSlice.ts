import {createSlice} from "@reduxjs/toolkit";

export const KEY_USER_NAME = "AUTH_KEY_USER_NAME";
export const KEY_RELOGIN_CODE = "AUTH_KEY_RELOGIN_CODE";

interface AuthState {
    userName: string | null;
    reLoginCode: string | null;
}

const authStateInit: AuthState = {
    userName: sessionStorage.getItem(KEY_USER_NAME),
    reLoginCode: sessionStorage.getItem(KEY_RELOGIN_CODE),
};

const authSlice = createSlice({
    name: 'auth',
    initialState: authStateInit,
    reducers: {

    }
});

export const authSliceReducer = authSlice.reducer;