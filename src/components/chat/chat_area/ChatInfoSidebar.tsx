import {formatFileSize, getFileExtension, type MediaKind} from "../../../utils/mediaCryptoHelper.ts";
import styles from './styles/ChatInfoSidebar.module.scss';
import {formatActionTime} from "../../../utils/FormatDateUtils.ts";
import {useMemo} from "react";


export interface SharedMediaItem {
    messageId: number;
    sender: string;
    createAt: string;
    mediaType: MediaKind;
    url: string;
    fileName: string;
    fileSize: number;
}

interface ChatInfoSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    conversationTitle: string;
    mediaItems: SharedMediaItem[];
    hasMore: boolean;
    isLoading: boolean;
    onLoadMore: () => void;
    onNavigateToMessage: (messageId: number) => void;
}
export const ChatInfoSidebar = ({
                                    isOpen,
                                    onClose,
                                    conversationTitle,
                                    mediaItems,
                                    hasMore,
                                    isLoading,
                                    onLoadMore,
                                    onNavigateToMessage,
                                }: ChatInfoSidebarProps) => {
    const {images, videos, files} = useMemo(() => {
        const sorted = [...mediaItems].sort((a, b) => b.messageId - a.messageId);
        return {
            images: sorted.filter((item) => item.mediaType === "image"),
            videos: sorted.filter((item) => item.mediaType === "video"),
            files: sorted.filter((item) => item.mediaType === "file"),
        };
    }, [mediaItems]);

    if (!isOpen) return null;

    return (
        <>
            <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
            <aside
                id="chat-info-sidebar"
                className={styles.sidebar}
                aria-label="Kho lưu trữ media hội thoại">

                <div className={styles.header}>
                    <h3 title={conversationTitle}>Media • {conversationTitle}</h3>
                    <button
                        type="button"
                        className={styles.closeBtn}
                        onClick={onClose}
                        aria-label="Đóng kho lưu trữ">
                        ×
                    </button>
                </div>

                <div className={styles.sectionsContainer}>
                    <section className={styles.sectionBox}>
                        <div className={styles.sectionHeader}>
                            <span>Ảnh</span>
                            <small>{images.length}</small>
                        </div>
                        <div className={styles.sectionBody}>
                            {images.length === 0 ? (
                                <div className={styles.emptyText}>Chưa có ảnh nào</div>)
                                : (<div className={styles.mediaGrid}>
                                    {images.map((item) => (
                                        <div key={`${item.messageId}-${item.url}`} className={styles.mediaTile}>
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className={styles.mediaLink}
                                                title={`Mở ảnh: ${item.fileName} (${item.sender})`}>
                                                <img src={item.url} alt={item.fileName} loading="lazy" />
                                            </a>

                                            <button
                                                type="button"
                                                className={styles.jumpMsgBtn}
                                                title="Đi tới tin nhắn"
                                                onClick={() => onNavigateToMessage(item.messageId)}>
                                                ↗
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <section className={styles.sectionBox}>
                        <div className={styles.sectionHeader}>
                            <span>Video</span>
                            <small>{videos.length}</small>
                        </div>
                        <div className={styles.sectionBody}>
                            {videos.length === 0 ? (
                                <div className={styles.emptyText}>Chưa có video nào</div>)
                                : (
                                <div className={styles.mediaGrid}>
                                    {videos.map((item) => (
                                        <div key={`${item.messageId}-${item.url}`} className={styles.mediaTile}>
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className={styles.mediaLink}
                                                title={`Mở video: ${item.fileName} (${item.sender})`}>
                                                <video src={item.url} preload="metadata" muted playsInline />
                                                <div className={styles.videoOverlay}>
                                                    <span className={styles.playIcon}>▶</span>
                                                </div>
                                            </a>
                                            <button
                                                type="button"
                                                className={styles.jumpMsgBtn}
                                                title="Đi tới tin nhắn"
                                                onClick={() => onNavigateToMessage(item.messageId)}>
                                                ↗
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <section className={styles.sectionBox}>
                        <div className={styles.sectionHeader}>
                            <span>Tệp đính kèm</span>
                            <small>{files.length}</small>
                        </div>
                        <div className={styles.sectionBody}>
                            {files.length === 0 ? (
                                <div className={styles.emptyText}>Chưa có tệp nào</div>)
                                : (
                                <div className={styles.fileList}>
                                    {files.map((file) => (
                                        <div key={`${file.messageId}-${file.url}`} className={styles.fileCard}>
                                            <div className={styles.fileExt}>{getFileExtension(file.fileName)}</div>
                                            <div className={styles.fileMeta}>
                                                <a
                                                    href={file.url}
                                                    download={file.fileName}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={styles.fileNameLink}
                                                    title={`Tải về: ${file.fileName}`}>
                                                    {file.fileName}
                                                </a>
                                                <div className={styles.fileSub}>
                                                    {[
                                                        file.fileSize > 0 ? formatFileSize(file.fileSize) : "",
                                                        file.sender,
                                                        formatActionTime(file.createAt),
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" • ")}
                                                </div>
                                            </div>
                                            <div className={styles.fileActions}>
                                                <button
                                                    type="button"
                                                    className={styles.iconAction}
                                                    title="Đi tới tin nhắn"
                                                    onClick={() => onNavigateToMessage(file.messageId)}>
                                                    ↗
                                                </button>
                                                <a
                                                    href={file.url}
                                                    download={file.fileName}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={styles.iconAction}
                                                    title="Tải xuống">
                                                    ↓
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {hasMore && (
                    <div className={styles.footerBar}>
                        <button
                            type="button"
                            className={styles.loadMoreBtn}
                            onClick={onLoadMore}
                            disabled={isLoading}
                        >
                            {isLoading ? "Đang tải thêm tin nhắn..." : "Tải thêm tin nhắn cũ"}
                        </button>
                    </div>
                )}
            </aside>
        </>
    );
};