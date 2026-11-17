 import styles from './styles/ChatArea.module.scss';
import type {ChatMessage} from "../../../types/chat/chat.ts";

interface MessageItemProps {
    message: ChatMessage;
    isMine: boolean;
    isRoom: boolean;
}

export const MessageItem = (
    {message, isMine, isRoom}: MessageItemProps
) => {
    return (
        <div className={`${styles.messageRow} ${
            isMine ? styles.myMessageRow : styles.otherMessageRow
        }`}>
            <div
                className={`${styles.messageBubble} ${
                    isMine ? styles.myBubble : styles.otherBubble
                }`}>
                {isRoom && !isMine && (
                    <span className={styles.senderName}>{message.name}</span>
                )}

                <p className={styles.messageText}>{message.mes}</p>
                <span className={styles.messageTime}>{message.createAt}</span>
            </div>
        </div>
    );
}