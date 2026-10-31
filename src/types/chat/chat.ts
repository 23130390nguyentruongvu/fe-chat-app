export interface User {
    id: number;
    name: string;
    avatar: string;
    lastMessage: string;
    lastMessageTime: string;
    isOnline: boolean;
}

export interface Message {
    id: number;
    senderId: number;
    content: string;
    time: string;
}