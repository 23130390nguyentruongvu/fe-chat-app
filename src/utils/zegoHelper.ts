import type {CallType} from "../slices/video-call/videoCallSlice.ts";
import {ZegoUIKitPrebuilt} from "@zegocloud/zego-uikit-prebuilt";

export const CALL_INVITE_PREFIX = "[CALL_INVITE]:";

export interface CallInviteData {
    roomID: string;
    callType: CallType;
    caller: string;
    target: string;
}

//chuan hoa chuoi cho id gui len zegocloud
const sanitizeId = (str: string): string => {
    return str.replace(/[^a-zA-Z0-9_]/g, "_");
};

export const generateCallRoomID = (
    callType: CallType,
    currentUser: string,
    targetName: string
): string => {
    const timestamp = Date.now();
    if (callType === "PEOPLE") {
        const sortedUsers = [sanitizeId(currentUser), sanitizeId(targetName)].sort();
        return `call_p_${sortedUsers[0]}_${sortedUsers[1]}_${timestamp}`;
    }
    return `call_r_${sanitizeId(targetName)}_${timestamp}`;
};

//tao message de gui qua SendChat ws
export const generateCallInviteMessage = (data: CallInviteData): string => {
    return `${CALL_INVITE_PREFIX}${JSON.stringify(data)}`;
};

export const parseCallInvite = (mes?: string): CallInviteData | null => {
    if (!mes || !mes.startsWith(CALL_INVITE_PREFIX)) return null;

    try {
        //cat bo chuoi prex
        const jsonStr = mes.slice(CALL_INVITE_PREFIX.length);
        const parsed = JSON.parse(jsonStr) as CallInviteData;
        if (parsed.roomID && parsed.callType && parsed.caller) {
            return parsed;
        }
        return null;
    } catch {
        return null;
    }
};

export const createZegoCallInstance = (roomID: string, userName: string) => {
    const appID = Number(import.meta.env.VITE_ZEGO_APP_ID);
    const serverSecret = import.meta.env.VITE_ZEGO_SERVER_SECRET as string;

    if (!appID || !serverSecret) {
        console.log("Thieu cau hinh")
        return;
    }

    const cleanUserID = `${sanitizeId(userName)}_${Math.floor(Math.random() * 10000)}`;

    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        appID,
        serverSecret,
        roomID,
        cleanUserID,
        userName//ten hien thi tren video call
    );

    return ZegoUIKitPrebuilt.create(kitToken);
};