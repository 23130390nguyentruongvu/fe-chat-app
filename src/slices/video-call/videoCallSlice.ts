import {createSlice, type PayloadAction} from "@reduxjs/toolkit";

export type CallType = "PEOPLE" | "ROOM";

export interface CallPayload {
    roomID: string;
    callType: CallType;
    targetName: string;
    callerName: string;
    isCaller: boolean;
}

interface CallState {
    isOpen: boolean;
    roomID: string | null;
    callType: CallType | null;
    targetName: string | null;
    callerName: string | null;
    isCaller: boolean;
    isMinimized: boolean;
}

const initialState: CallState = {
    isOpen: false,
    roomID: null,
    callType: null,
    targetName: null,
    callerName: null,
    isCaller: false,
    isMinimized: false,
};

const videoCallSlice = createSlice({
   name: "video-call",
   initialState: initialState,
   reducers: {
       startCall: (state, action: PayloadAction<CallPayload>) => {
           state.isOpen = true;
           state.roomID = action.payload.roomID;
           state.callType = action.payload.callType;
           state.targetName = action.payload.targetName;
           state.callerName = action.payload.callerName;
           state.isCaller = true;
           state.isMinimized = false;
       },
       joinCall: (state, action: PayloadAction<CallPayload>) => {
           state.isOpen = true;
           state.roomID = action.payload.roomID;
           state.callType = action.payload.callType;
           state.targetName = action.payload.targetName;
           state.callerName = action.payload.callerName;
           state.isCaller = false;
           state.isMinimized = false;
       },
       endCall: (state) => {
           state.isOpen = false;
           state.roomID = null;
           state.callType = null;
           state.targetName = null;
           state.callerName = null;
           state.isCaller = false;
           state.isMinimized = false;
       },
       toggleMinimize: (state) => {
           state.isMinimized = !state.isMinimized;
       },
   }
});

export const { startCall, joinCall, endCall, toggleMinimize } = videoCallSlice.actions;
export const videoCallReducer = videoCallSlice.reducer;