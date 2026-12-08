import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {SidebarConversation} from "../../types/chat/chat.ts";
import type {UserOrRoomData} from "../../types/websocket/payload.ts";

export type SidebarFilter = 'ALL' | 'PEOPLE' | 'ROOM';

//State của sidebar trong home
interface SidebarState {
    items: SidebarConversation[];
    searchKeyword: string;
    sidebarFilter: SidebarFilter;
    isLoading: boolean;
}

const initialState: SidebarState = {
    items: [],
    searchKeyword: '',
    sidebarFilter: 'ALL',
    isLoading: false,
};

const sidebarSlice = createSlice({
    name: 'sidebarHome',
    initialState,
    reducers: {
        setSidebarLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setSearchKeyword:(state, action: PayloadAction<string>) => {
            state.searchKeyword = action.payload;
        },
        setUserOrRoomList:(state, action: PayloadAction<UserOrRoomData[]>) => {
            state.items = action.payload;
            state.isLoading = false;
        },
        setSidebarFilter: (state, action: PayloadAction<SidebarFilter>) => {
            state.sidebarFilter = action.payload;
        },
        resetSidebar: () => initialState,
        updateConversationRealtime: (state, action: PayloadAction<SidebarConversation>) => {
            const index = state.items.findIndex(
                (i) => i.name === action.payload.name && i.type === action.payload.type
            );
            //Nếu là tin mới thì chèn vào index đầu
            if(index === -1) {
                state.items.unshift(action.payload);
            }else {
                //giữ lại cácgia tri cu cua sidebar conversation
                const updated = {...state.items[index], ...action.payload};
                state.items.splice(index, 1);//caat no di
                state.items.unshift(updated);//chen no len
            }
        },
        updateConversationLastMessage: (state, action: PayloadAction<{
            name: string;
            type: 0 | 1;
            lastMessage: string;
        }>) => {
            const conversation = state.items.find(
                (item) => item.name === action.payload.name && item.type === action.payload.type
            );
            if (conversation && !conversation.lastMessage) {
                conversation.lastMessage = action.payload.lastMessage;
            }
        },
        removeConversation: (state, action: PayloadAction<{name: string; type: 0 | 1}>) => {
            state.items = state.items.filter(
                (item) => item.name !== action.payload.name || item.type !== action.payload.type
            );
        },
        markConversationRead: (state, action: PayloadAction<{name: string; type: 0 | 1}>) => {
            const conversation = state.items.find(
                (item) => item.name === action.payload.name && item.type === action.payload.type);
            if (conversation) {
                conversation.hasUnread = false;
            }
        },
        updateUserOnlineStatus: (state, action: PayloadAction<{
            name: string;
            isOnline?: boolean;
        }>) => {
            const index = state.items.findIndex(
                (i) => i.name === action.payload.name && i.type === 0
            );

            if(index !== -1) {
                state.items[index].isOnline = action.payload.isOnline;
            }
        }
    },
});

export const {
    setSidebarLoading,
    setUserOrRoomList,
    setSearchKeyword,
    setSidebarFilter,
    resetSidebar,
    updateConversationRealtime,
    updateConversationLastMessage,
    removeConversation,
    markConversationRead,
    updateUserOnlineStatus,
} = sidebarSlice.actions;

export const sidebarHomeReducer = sidebarSlice.reducer;