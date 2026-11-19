import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useEffect, useReducer, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { ChatWithUserData } from '../../../types/websocket/payload';
import styles from './styles/ChatArea.module.scss';
import { ChatHeader } from './ChatHeader.tsx';
import { MessageList } from './MessageList.tsx';
import { ChatMessageInput } from './MessageInput.tsx';
import NoChatSelect from './NoChatSelect.tsx';

type ChatType = 'ROOM' | 'PEOPLE';

interface ChatSelection {
    name: string;
    type: ChatType;
}

interface ChatAreaState {
    selection: ChatSelection | null;
}

const mockUser = 'vu';

const initialChatAreaState: ChatAreaState = {
    selection: null,
};

const chatAreaSlice = createSlice({
    name: 'chatArea',
    initialState: initialChatAreaState,
    reducers: {
        selectChat: (state, action: PayloadAction<ChatSelection>) => {state.selection = action.payload;},
        clearSelectedChat: (state) => {
            state.selection = null;
        },
    },
});

const { clearSelectedChat, selectChat } = chatAreaSlice.actions;

const initMess: ChatWithUserData[] = [
    {
        id: 1,
        name: 'kiz',
        to: 'vu',
        mes: 'Chào bạn, giao diện chat area lên khung xong chưa?',
        createAt: '2026-11-17 16:40:00',
        type: 0,
    },
    {
        id: 2,
        name: 'vu',
        to: 'kiz',
        mes: 'Chào bạn, giao diện chat area lên khung xong chưa?',
        createAt: '2026-11-19 16:40:00',
        type: 0,
    },
];

function parseChatSelection(value: unknown): ChatSelection | null {
    if (typeof value !== 'object' || value === null || !('name' in value) || !('type' in value)) {
        return null;
    }

    const { name, type } = value;
    if (typeof name !== 'string' || (type !== 'ROOM' && type !== 'PEOPLE')) {
        return null;
    }

    return { name, type };
}

export default function ChatArea() {
    const location = useLocation();
    const [chatState, dispatch] = useReducer(chatAreaSlice.reducer, initialChatAreaState);
    const [messages, setMessages] = useState<ChatWithUserData[]>(initMess);

    useEffect(() => {
        const selection = parseChatSelection(location.state);
        if (selection) {
            dispatch(selectChat(selection));
        } else {
            dispatch(clearSelectedChat());
        }
    }, [location.state]);

    const selection = chatState.selection;
    if (!selection) {
        return <NoChatSelect />;
    }

    const { name: targetName, type } = selection;
    const isRoom = type === 'ROOM';

    const handleMockSend = (content: string) => {
        const newMsg: ChatWithUserData = {
            id: Date.now(),
            name: mockUser,
            to: targetName,
            mes: content,
            createAt: '2026-11-17 17:05:00',
            type: isRoom ? 1 : 0,
        };
        setMessages((prev) => [...prev, newMsg]);
    };

    return (
        <section className={styles.chatArea}>
            <ChatHeader
                name={targetName}
                isRoom={isRoom}
                isOnline={true}
                memberCount={5}
            />

            <MessageList
                messages={messages}
                currentUser={mockUser}
                isRoom={isRoom}
            />

            <ChatMessageInput
                targetName={targetName}
                onSendMessage={handleMockSend}
            />
        </section>
    );
}