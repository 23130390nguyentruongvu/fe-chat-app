import {configureStore} from "@reduxjs/toolkit";
import {sidebarHomeReducer} from '../slices/home/sidebarSlice.ts';

export const store = configureStore({
    reducer: {
        sidebarHome: sidebarHomeReducer,
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;