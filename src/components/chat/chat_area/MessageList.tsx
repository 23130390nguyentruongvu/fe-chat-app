import type {ChatMessage} from "../../../types/chat/chat.ts";
import {useEffect, useRef} from "react";
import styles from './styles/ChatArea.module.scss';
import {MessageItem} from "./MessageItem.tsx";
interface MessageListProps {
    messages: ChatMessage[];
    currentUser: string;
    isRoom: boolean;
}

export const MessageList = (
    {currentUser, isRoom, messages}: MessageListProps
) => {
    //lay ra tham chieu cua danh sach tin nhan
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (listRef.current)
            listRef.current.scrollTop = listRef.current.scrollHeight;
    }, [messages]);
    return (
        <div ref={listRef} className={styles.messageList}>
            {messages.map((msg) => (
                <MessageItem
                    key={msg.id}
                    message={msg}
                    isMine={msg.name === currentUser}
                    isRoom={isRoom}
                />
            ))}
        </div>
    );
}