import {configureStore} from "@reduxjs/toolkit";
import {sidebarHomeReducer} from '../slices/home/sidebarSlice.ts';
import {authSliceReducer} from '../slices/auth/authSlice.ts';
import {chatAreaReducer} from "../slices/chat_area/chatAreaSlice.ts";
import {discoverReducer} from "../slices/home/discoverSlice.ts";
import {videoCallReducer} from "../slices/video-call/videoCallSlice.ts";

export const store = configureStore({
    reducer: {
        sidebarHome: sidebarHomeReducer,
        auth: authSliceReducer,
        chatArea: chatAreaReducer,
        discoverSidebar: discoverReducer,
        videoCall: videoCallReducer
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;