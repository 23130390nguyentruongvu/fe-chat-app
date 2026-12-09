import type { UserOrRoomData, ChatWithUserData } from '../websocket/payload';

//Kế thưaf lại item được load về để hiện danh sách các user hoặc room tương ứng
export interface SidebarConversation extends UserOrRoomData {
    lastMessage?: string;
    hasUnread?: boolean;
    avatarUrl?: string;
    isOnline?: boolean;//dùng cho user type 0
}

export interface ChatMessage extends ChatWithUserData {
    localPending?: boolean;
}