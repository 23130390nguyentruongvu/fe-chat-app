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
    isHost: boolean;
}

interface ChatAreaState {
    selection: ChatSelection | null;
    messages: ChatMessage[];
    roomMembers: RoomMember[];
    page: number;
    hasMore: boolean;
    isLoading: boolean;
    error: string | null;
    roomLeaveError: string | null;
    pendingOutRoomName: string | null;
}

const initialChatAreaState: ChatAreaState = {
    selection: null,
    messages: [],
    roomMembers: [],
    page: 1,
    hasMore: true,
    isLoading: false,
    error: null,
    roomLeaveError: null,
    pendingOutRoomName: null,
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
            state.pendingOutRoomName = null;
        },
        startLeavingRoom: (state, action: PayloadAction<string>) => {
            state.pendingOutRoomName = action.payload;
            state.error = null;
            state.roomLeaveError = null;
        },
        clearPendingOutRoom: (state) => {
            state.pendingOutRoomName = null;
        },
        setRoomLeaveError: (state, action: PayloadAction<string>) => {
            state.roomLeaveError = action.payload;
        },
        clearRoomLeaveError: (state) => {
            state.roomLeaveError = null;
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
                const pendingMessages = state.messages.filter((message) => message.localPending);
                const incomingIds = new Set(sortedIncoming.map((message) => message.id));
                state.messages = [...sortedIncoming, ...pendingMessages.filter((message) => !incomingIds.has(message.id)),];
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
        addOptimisticMessage: (
            state,
            action: PayloadAction<{selection: ChatSelection; message: ChatMessage}>
        ) => {
            const {selection, message} = action.payload;
            const currentSelection = state.selection;
            if (
                !currentSelection ||
                currentSelection.name !== selection.name ||
                currentSelection.type !== selection.type
            ) {
                return;
            }

            state.messages.push(message);
        },
        receiveRealtimeMessage: (
            state,
            action: PayloadAction<{selection: ChatSelection; message: ChatMessage}>
        ) => {
            const {selection, message} = action.payload;
            const currentSelection = state.selection;
            if (
                !currentSelection ||
                currentSelection.name !== selection.name ||
                currentSelection.type !== selection.type
            ) {
                return;
            }

            const pendingIndex = state.messages.findIndex((item) =>
                item.localPending &&
                item.name === message.name &&
                item.to === message.to &&
                item.mes === message.mes
            );
            if (pendingIndex !== -1) {
                const pendingMessage = state.messages[pendingIndex];
                state.messages[pendingIndex] = {
                    ...message,
                    id: pendingMessage.id,
                    createAt: pendingMessage.createAt,
                };
                return;
            }

            if (state.messages.some((item) => item.id === message.id)) {
                return;
            }

            state.messages.push(message);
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
    startLeavingRoom,
    clearPendingOutRoom,
    setRoomLeaveError,
    clearRoomLeaveError,
    startLoadMore,
    receiveMessagesPage,
    addOptimisticMessage,
    receiveRealtimeMessage,
    setChatAreaError,
} = chatAreaSlice.actions;

export const chatAreaReducer = chatAreaSlice.reducer;