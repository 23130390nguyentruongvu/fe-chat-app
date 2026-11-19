import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import type {ChatMessage} from "../../types/chat/chat.ts";

type ChatType = 'ROOM' | 'PEOPLE';
const PAGE_SIZE = 50;

export interface ChatSelection {
    name: string;
    type: ChatType;
}

export interface RoomMember {
    id: number;
    name?: string;
}

interface ChatAreaState {
    selection: ChatSelection | null;
    messages: ChatMessage[];
    roomMembers: RoomMember[];
    page: number;
    hasMore: boolean;
    isLoading: boolean;
    error: string | null;
}

const initialChatAreaState: ChatAreaState = {
    selection: null,
    messages: [],
    roomMembers: [],
    page: 1,
    hasMore: true,
    isLoading: false,
    error: null,
};

const chatAreaSlice = createSlice({
    name: 'chatArea',
    initialState: initialChatAreaState,
    reducers: {
        selectChat: (state, action: PayloadAction<ChatSelection>) => {
            state.selection = action.payload;
            //reset lai de tranh hien thi tin nhan khong chinh xac cho nguoi hoac room moi
            state.messages = [];
            state.roomMembers = [];
            state.page = 1;
            state.hasMore = true;
            state.isLoading = true;
            state.error = null;
        },
        clearSelectedChat: (state) => {
            state.selection = null;
            state.messages = [];
            state.roomMembers = [];
            state.page = 1;
            state.hasMore = true;
            state.isLoading = false;
            state.error = null;
        },
        //Khi cuon len thi loading + tang page
        startLoadMore: (state) => {
            if (!state.hasMore || state.isLoading) return;
            state.page += 1;
            state.isLoading = true;
        },
        //Khi keo duoc 50 tin moi thi goi ham nay
        receiveMessagesPage: (
            state,
            action: PayloadAction<{
                messages: ChatMessage[];
                members?: RoomMember[];//Room thi co them members
            }>
        ) => {
            const { messages, members } = action.payload;

            const sortedIncoming: ChatMessage[] =
                [...messages].sort(
                    //duong thi a dung sau b, am thi a dung truoc b
                    (a, b) => a.id - b.id
                );

            //neu load lan dau
            if (state.page === 1) {
                state.messages = sortedIncoming;
            }
            //neu khong tuc truoc do no da load lan dau
            else {
                //lay ra cac id tu messages dang co cua state hien tai
                const existingIds = new Set(
                    state.messages.map(
                        (m) => m.id
                    )
                );

                //lay ra cac message co id chua tung co trong messages cua state hien tai
                const uniqueOldMessages = sortedIncoming.filter(
                    (m) => !existingIds.has(m.id)
                );

                state.messages = [...uniqueOldMessages, ...state.messages];
            }

            if (members) {
                state.roomMembers = members;
            }

            //Neu tin nhan dau vao co do dai < PAGE_SIZE tuc la no khong the load duoc nua
            state.hasMore = messages.length >= PAGE_SIZE;
            state.isLoading = false;
            state.error = null;
        },
        setChatAreaError: (state, action: PayloadAction<string>) => {
            state.error = action.payload;
            state.isLoading = false;
        },
    },
});

export const {
    selectChat,
    clearSelectedChat,
    startLoadMore,
    receiveMessagesPage,
    setChatAreaError,
} = chatAreaSlice.actions;

export const chatAreaReducer = chatAreaSlice.reducer;