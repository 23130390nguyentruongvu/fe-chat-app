import {configureStore} from "@reduxjs/toolkit";
import {sidebarHomeReducer} from '../slices/home/sidebarSlice.ts';
import {authSliceReducer} from '../slices/auth/authSlice.ts';

export const store = configureStore({
    reducer: {
        sidebarHome: sidebarHomeReducer,
        auth: authSliceReducer
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;