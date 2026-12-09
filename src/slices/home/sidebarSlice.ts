import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {SidebarConversation} from "../../types/chat/chat.ts";

export type SidebarFilter = 'ALL' | 'PEOPLE' | 'ROOM';

//State của sidebar trong home
interface SidebarState {
    items: SidebarConversation[];
    searchKeyword: string;
    sidebarFilter: SidebarFilter;
    isLoading: boolean;
    avatarsByUsername: Record<string, string>;
}

const initialState: SidebarState = {
    items: [],
    searchKeyword: '',
    sidebarFilter: 'ALL',
    isLoading: false,
    avatarsByUsername: {},
};

export const getAvatarKey = (name: string, type: 0 | 1): string =>
    `${type === 1 ? "room" : "user"}_${name.trim()}`;

const sidebarSlice = createSlice({
    name: 'sidebarHome',
    initialState,
    reducers: {
        setSidebarLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
        setSearchKeyword: (state, action: PayloadAction<string>) => {
            state.searchKeyword = action.payload;
        },
        setUserOrRoomList: (state, action: PayloadAction<SidebarConversation[]>) => {
            state.items = action.payload.map((item) => {
                const key = getAvatarKey(item.name, item.type);
                return {
                    ...item,
                    avatarUrl: item.avatarUrl ?? state.avatarsByUsername[key],
                };
            });
            state.isLoading = false;
        },
        setSidebarFilter: (state, action: PayloadAction<SidebarFilter>) => {
            state.sidebarFilter = action.payload;
        },
        resetSidebar: () => initialState,
        updateConversationRealtime: (state, action: PayloadAction<SidebarConversation>) => {
            const key = getAvatarKey(action.payload.name, action.payload.type);
            const incoming = {
                ...action.payload,
                avatarUrl: action.payload.avatarUrl ?? state.avatarsByUsername[key],
            };

            const index = state.items.findIndex(
                (item) => item.name === incoming.name && item.type === incoming.type
            );
            //Nếu là tin mới thì chèn vào index đầu
            if (index === -1) {
                state.items.unshift(incoming);
            } else {
                //giữ lại cácgia tri cu cua sidebar conversation
                const updated = {...state.items[index], ...incoming};
                state.items.splice(index, 1);//caat no di
                state.items.unshift(updated);//chen no len
            }
        },
        removeConversation: (state, action: PayloadAction<{ name: string; type: 0 | 1 }>) => {
            state.items = state.items.filter(
                (item) => item.name !== action.payload.name || item.type !== action.payload.type
            );
        },
        markConversationRead: (state, action: PayloadAction<{ name: string; type: 0 | 1 }>) => {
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

            if (index !== -1) {
                state.items[index].isOnline = action.payload.isOnline;
            }
        },
        mergeAvatars: (state, action: PayloadAction<Record<string, string>>) => {
            state.avatarsByUsername = {
                ...state.avatarsByUsername,
                ...action.payload,
            };
            state.items = state.items.map((item) => {
                const key = getAvatarKey(item.name, item.type);
                return state.avatarsByUsername[key]
                    ? { ...item, avatarUrl: state.avatarsByUsername[key] }
                    : item;
            });
        },
    },
});

export const {
    setSidebarLoading,
    setUserOrRoomList,
    setSearchKeyword,
    setSidebarFilter,
    resetSidebar,
    updateConversationRealtime,
    removeConversation,
    markConversationRead,
    updateUserOnlineStatus,
    mergeAvatars
} = sidebarSlice.actions;

export const sidebarHomeReducer = sidebarSlice.reducer;