import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export type DiscoverPendingAction = "CHECK_USER" | "JOIN_ROOM" | "CREATE_ROOM" | null;
interface DiscoverState {
    isExpanded: boolean;
    targetName: string;//chua chuoi ma user nhap vao (Room|User)
    isRoomMode: boolean;
    pendingAction: DiscoverPendingAction;//luu lai hanh dong cuoi request cua user
    error: string;
}

const initialState: DiscoverState = {
    isExpanded: false,
    error: null,
    isRoomMode: false,
    pendingAction: null,
    targetName: ""
}

const discoverSlice = createSlice({
    name: "discover",
    initialState: initialState,
    reducers: {
        clearTargetName: (state) => {
            state.targetName = ""
        },

        toggleExpanded: (state) => {
            state.isExpanded = !state.isExpanded;
            state.error = null;
        },
        setTargetName: (state, action: PayloadAction<string>) => {
            state.targetName = action.payload;
        },
        setRoomMode: (state, action: PayloadAction<boolean>) => {
            state.isRoomMode = action.payload;
        },
        startRequest: (state, action: PayloadAction<DiscoverPendingAction>) => {
            state.pendingAction = action.payload;
            state.error = null;
        },
        doneRequest: (state) => {
            state.pendingAction = null;
            state.error = null;
        },
        failedRequest: (state, action: PayloadAction<string>) => {
            state.pendingAction = null;
            state.error = action.payload;
        }
    }
});

export const {
    startRequest,
    doneRequest,
    failedRequest,
    setRoomMode,
    toggleExpanded,
    setTargetName,
    clearTargetName
} = discoverSlice.actions;

export const discoverReducer = discoverSlice.reducer;