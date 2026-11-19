import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

type ChatType = 'ROOM' | 'PEOPLE';

export interface ChatSelection {
    name: string;
    type: ChatType;
}

interface ChatAreaState {
    selection: ChatSelection | null;
}

const initialChatAreaState: ChatAreaState = {
    selection: null,
};

const chatAreaSlice = createSlice({
    name: 'chatArea',
    initialState: initialChatAreaState,
    reducers: {
        selectChat: (state, action: PayloadAction<ChatSelection>) => {
            state.selection = action.payload;
        },
        clearSelectedChat: (state) => {
            state.selection = null;
        },
    },
});

export const {
    selectChat, clearSelectedChat
} = chatAreaSlice.actions;

export const chatAreaReducer = chatAreaSlice.reducer;