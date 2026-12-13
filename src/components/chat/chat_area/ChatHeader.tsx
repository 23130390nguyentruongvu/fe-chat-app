import styles from './styles/ChatArea.module.scss';
import roomImg from "../../../assets/room.png";
import userImg from "../../../assets/people.png";
import {AvatarCropModal} from "../../common/AvatarCropModal.tsx";
import {useRef, useState} from "react";

interface ChatHeaderProps {
    name: string;
    isRoom: boolean;
    isOnline?: boolean;
    memberCount?: number;
    onLeaveRoom?: () => void;
    isLeavingRoom?: boolean;
    onStartVideoCall?: () => void;
    onToggleMembersPopup?: () => void;
    isMembersPopupOpen?: boolean;
    onToggleMessageSearch?: () => void;
    isMessageSearchOpen?: boolean;
    avatarUrl?: string | null;
    isRoomHost?: boolean;
    onRoomAvatarUpdated?: (avatarUrl: string) => void;
    onToggleInfoSidebar?: () => void;
    isInfoSidebarOpen?: boolean;
}

export const ChatHeader = (
    {
        onStartVideoCall,
        memberCount,
        isRoom,
        isOnline,
        name,
        onLeaveRoom,
        isLeavingRoom,
        onToggleMembersPopup,
        isMembersPopupOpen = false,
        onToggleMessageSearch,
        isMessageSearchOpen = false,
        avatarUrl,
        isRoomHost = false,
        onRoomAvatarUpdated,
        onToggleInfoSidebar,
        isInfoSidebarOpen = false,
    }: ChatHeaderProps
) => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
    const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

    const defaultAvatar = isRoom ? roomImg : userImg;
    const candidateAvatar = avatarUrl || defaultAvatar;
    const resolvedAvatar = failedAvatarUrl === candidateAvatar ? defaultAvatar : candidateAvatar;

    const handleCloseCropModal = () => {
        if (cropImageSrc) {
            URL.revokeObjectURL(cropImageSrc);
        }
        setCropImageSrc(null);
    };

    return (
        <header className={styles.chatHeader}>
            <div className={styles.headerLeft}>
                <div className={styles.avatarWrapper}>
                    <img
                        src={resolvedAvatar}
                        alt={name}
                        className={styles.headerAvatar}
                        onError={() => { if (candidateAvatar !== defaultAvatar) setFailedAvatarUrl(candidateAvatar); }}
                    />
                    {!isRoom && (
                        <span
                            className={`${styles.onlineDot} ${
                                isOnline ? styles.onlineDotActive : styles.onlineDotOffline
                            }`}
                        />
                    )}
                    {isRoom && isRoomHost && (
                        <>
                            <button
                                type="button"
                                className={styles.changeRoomAvatarBtn}
                                title="Đổi ảnh đại diện nhóm"
                                aria-label="Đổi ảnh đại diện nhóm"
                                onClick={() => fileInputRef.current?.click()}>
                                <i className="fa-solid fa-camera" />
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    if (cropImageSrc) {
                                        URL.revokeObjectURL(cropImageSrc);
                                    }
                                    setCropImageSrc(URL.createObjectURL(file));
                                    e.target.value = "";
                                }}
                            />
                        </>
                    )}
                </div>

                <div className={styles.headerInfo}>
                    <h3 className={styles.headerName}>{name}</h3>
                    <span className={styles.headerStatus}>
            {isRoom
                ? `${memberCount} thành viên`
                : isOnline
                    ? 'Đang hoạt động'
                    : 'Ngoại tuyến'}
          </span>
                </div>
            </div>

            <div className={styles.headerActions}>
                <button
                    type="button"
                    className={styles.actionBtn}
                    title="Gọi video"
                    onClick={onStartVideoCall}>
                    <i className="fa-solid fa-video" />
                </button>
                <button
                    type="button"
                    title="Tìm kiếm tin nhắn"
                    aria-label="Tìm kiếm tin nhắn"
                    aria-expanded={isMessageSearchOpen}
                    aria-controls={isMessageSearchOpen ? "message-search-panel" : undefined}
                    onClick={onToggleMessageSearch}>
                    <i className="fa-solid fa-magnifying-glass" />
                </button>
                {isRoom && (
                    <button
                        type="button"
                        title="Danh sách thành viên"
                        aria-expanded={isMembersPopupOpen}
                        aria-controls={isMembersPopupOpen ? "room-members-popup" : undefined}
                        onClick={onToggleMembersPopup}>
                        <i className="fa-solid fa-users" />
                    </button>
                )}

                <button
                    type="button"
                    title="Kho lưu trữ media"
                    aria-label="Kho lưu trữ media"
                    aria-expanded={isInfoSidebarOpen}
                    aria-controls={isInfoSidebarOpen ? "chat-info-sidebar" : undefined}
                    className={isInfoSidebarOpen ? styles.activeActionBtn : undefined}
                    onClick={onToggleInfoSidebar}>
                    <i className="fa-solid fa-folder-open" />
                </button>

                {isRoom && (
                    <button
                        type="button"
                        title="Rời phòng"
                        className={styles.leaveRoomBtn}
                        onClick={onLeaveRoom}
                        disabled={isLeavingRoom}>
                        <i className="fa-solid fa-right-from-bracket" />
                    </button>
                )}
            </div>
            {isRoom && isRoomHost && (
                <AvatarCropModal
                    isOpen={Boolean(cropImageSrc)}
                    imageSrc={cropImageSrc}
                    username={name}
                    type={1}
                    onClose={handleCloseCropModal}
                    onUploaded={(newUrl) => onRoomAvatarUpdated?.(newUrl)}
                />
            )}
        </header>
    );
}