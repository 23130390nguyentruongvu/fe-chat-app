import styles from "../chat/chat_area/styles/ChatArea.module.scss";
import {type EncryptedMediaPayload, formatFileSize} from "../../utils/mediaCryptoHelper.ts";

interface MediaMessageContentProps {
    mediaData: EncryptedMediaPayload;
}

export const MediaMessageContent = ({ mediaData }: MediaMessageContentProps) => {
    switch (mediaData.mediaType) {
        case "image":
            return (
                <div className={styles.mediaImageWrapper}>
                    <a href={mediaData.url} target="_blank" rel="noopener noreferrer">
                        <img
                            src={mediaData.url}
                            alt={mediaData.fileName}
                            className={styles.chatImage}
                            loading="lazy"
                        />
                    </a>
                </div>
            );

        case "video":
            return (
                <div className={styles.mediaVideoWrapper}>
                    <video
                        src={mediaData.url}
                        controls
                        preload="metadata"
                        className={styles.chatVideo}
                    />
                </div>
            );

        case "file":
        default:
            return (
                <a href={mediaData.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={mediaData.fileName}
                    className={styles.fileAttachmentCard}>
                    <div className={styles.fileIcon}>
                        <i className="fa-solid fa-file-arrow-down" />
                    </div>
                    <div className={styles.fileDetails}>
                        <span className={styles.fileName} title={mediaData.fileName}>
                            {mediaData.fileName}
                        </span>
                        <span className={styles.fileSize}>
                            {formatFileSize(mediaData.fileSize)}
                        </span>
                    </div>
                </a>
            );
    }
};