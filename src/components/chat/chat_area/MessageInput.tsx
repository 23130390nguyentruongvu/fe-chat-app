import {type ChangeEvent, useRef, useState} from "react";
import styles from './styles/ChatArea.module.scss';

interface MessageInputProps {
    targetName: string;
    onSendMessage: (content: string) => boolean;
    onMediaSelect?: (file: File) => void;
}

export const ChatMessageInput = (
    {onSendMessage, targetName, onMediaSelect}: MessageInputProps
) => {
    const [text, setText] = useState('');
    const imageInputRef = useRef<HTMLInputElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const handleSubmit = (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;

        if (onSendMessage(trimmed)) {
            setText('');
        }
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && onMediaSelect) {
            onMediaSelect(file);
        }
        e.target.value = "";
    };

    return (
        <form onSubmit={handleSubmit} className={styles.messageInputForm}>
            <input
                ref={imageInputRef}
                type="file"
                hidden
                accept="image/*"
                onChange={handleFileChange}/>

            <input
                ref={fileInputRef}
                type="file"
                hidden
                accept="video/*, .pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt"
                onChange={handleFileChange}/>

            <button
                type="button"
                className={styles.attachBtn}
                title="Gửi hình ảnh"
                onClick={() => imageInputRef.current?.click()}>
                <i className="fa-regular fa-image" />
            </button>

            <button
                type="button"
                className={styles.attachBtn}
                title="Đính kèm tệp tin"
                onClick={() => fileInputRef.current?.click()}>
                <i className="fa-solid fa-paperclip" />
            </button>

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