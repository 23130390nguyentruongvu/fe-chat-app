import { useState } from 'react';
import { useParams } from 'react-router-dom';
import type { ChatWithUserData } from '../../../types/websocket/payload';
import styles from './styles/ChatArea.module.scss';
import {ChatHeader} from "./ChatHeader.tsx";
import {MessageList} from "./MessageList.tsx";
import {ChatMessageInput} from "./MessageInput.tsx";

interface ChatAreaProps {
    chatType: 'ROOM' | 'PEOPLE';
}

const mockUser = 'vu';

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

export default function ChatArea({ chatType }: ChatAreaProps) {
    const { name } = useParams<{ name: string }>();
    const targetName = name ? decodeURIComponent(name) : 'Cuộc trò chuyện';
    const isRoom = chatType === 'ROOM';

    const [messages, setMessages] = useState<ChatWithUserData[]>(initMess);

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