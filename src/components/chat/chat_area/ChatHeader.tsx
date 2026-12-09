import styles from './styles/ChatArea.module.scss';
import roomImg from "../../../assets/room.png";
import userImg from "../../../assets/people.png";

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
    }: ChatHeaderProps
) => {
    return (
        <header className={styles.chatHeader}>
            <div className={styles.headerLeft}>
                <div className={styles.avatarWrapper}>
                    <img
                        src={isRoom ? roomImg : userImg}
                        alt={name}
                        className={styles.headerAvatar}
                    />
                    {!isRoom && (
                        <span
                            className={`${styles.onlineDot} ${
                                isOnline ? styles.onlineDotActive : styles.onlineDotOffline
                            }`}
                        />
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
        </header>
    );
}