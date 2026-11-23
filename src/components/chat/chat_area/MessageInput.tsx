import {useState} from "react";
import styles from './styles/ChatArea.module.scss';

interface MessageInputProps {
    targetName: string;
    onSendMessage: (content: string) => boolean;
}

export const ChatMessageInput = (
    {onSendMessage, targetName}: MessageInputProps
) => {
    const [text, setText] = useState('');
    const handleSubmit = (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;

        if (onSendMessage(trimmed)) {
            setText('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className={styles.messageInputForm}>
            <input
                type="text"
                className={styles.textInput}
                placeholder={`Nhập tin nhắn tới ${targetName}...`}
                value={text}
                onChange={(e) => setText(e.target.value)}/>

            <button type="submit" className={styles.sendBtn}>
                <span>Gửi</span>
                <i className="fa-solid fa-paper-plane" />
            </button>
        </form>
    );
}