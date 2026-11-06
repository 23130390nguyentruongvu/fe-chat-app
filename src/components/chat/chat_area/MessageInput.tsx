import { useState } from "react";
import styles from "./MessageInput.module.css";

interface MessageInputProps {
    theme: "light" | "dark";
}

export default function MessageInput({ theme }: MessageInputProps) {
    const [message, setMessage] = useState("");

    return (
        <div className={styles.composer} data-theme={theme} aria-label="Thanh soạn tin nhắn">
            <div className={styles.composerRow}>
                <div className={styles.actionGroup}>
                    <button
                        type="button"
                        className={styles.toolButton}
                        aria-label="Đính kèm tệp hoặc thư mục"
                        title="Đính kèm tệp hoặc thư mục"
                    >
                        <i className="fa-solid fa-paperclip" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className={styles.toolButton}
                        aria-label="Gửi hình ảnh"
                        title="Gửi hình ảnh"
                    >
                        <i className="fa-regular fa-image" aria-hidden="true" />
                    </button>
                </div>

                <div className={styles.inputFrame}>
                    <textarea
                        className={styles.textInput}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Nhập tin nhắn..."
                        aria-label="Nội dung tin nhắn"
                        rows={1}
                    />
                    <button
                        type="button"
                        className={styles.toolButton}
                        aria-label="Emoji"
                        title="Emoji"
                    >
                        <i className="fa-regular fa-face-smile" aria-hidden="true" />
                    </button>
                </div>

                <button
                    type="button"
                    className={`${styles.sendButton} ${message.trim() ? styles.sendText : styles.sendLike}`}
                    aria-label={message.trim() ? "Gửi tin nhắn" : "Thích"}
                    title={message.trim() ? "Gửi tin nhắn" : "Thích"}
                >
                    {message.trim()
                        ? <i className="fa-solid fa-paper-plane" aria-hidden="true" />
                        : <i className="fa-solid fa-thumbs-up" aria-hidden="true" />}
                </button>
            </div>
        </div>
    );
}
