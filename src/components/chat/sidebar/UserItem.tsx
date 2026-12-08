import type {SidebarConversation} from "../../../types/chat/chat.ts";
import styles from "./styles/Sidebar.module.scss";
import roomImg from "../../../assets/room.png";
import userImg from "../../../assets/people.png";
import {useCallback} from "react";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {type ChatSelection, selectChat} from "../../../slices/chat_area/chatAreaSlice.ts";
import {markConversationRead} from "../../../slices/home/sidebarSlice.ts";
import {formatActionTime} from "../../../utils/FormatDateUtils.ts";

export default function UserOrRoomItem({
    userOrRoom,
    isCurrentUser = false,
    isHost = false,
}: {
    userOrRoom: SidebarConversation;
    isCurrentUser?: boolean;
    isHost?: boolean;
}) {
    const dispatch = useAppDispatch();
    const selection = useAppSelector((state) => state.chatArea.selection);
    const isSelected = selection?.name === userOrRoom.name &&
        ((selection.type === "ROOM" && userOrRoom.type === 1) ||
            (selection.type === "PEOPLE" && userOrRoom.type === 0));

    const onClick = useCallback(() => {
        dispatch(markConversationRead({name: userOrRoom.name, type: userOrRoom.type}));
        const chatSelection: ChatSelection = {
            name: userOrRoom.name,
            type: userOrRoom.type === 1 ? 'ROOM' : 'PEOPLE'
        };
        dispatch(selectChat(chatSelection));
    }, [dispatch, userOrRoom.name, userOrRoom.type]);

    return (
        <button
            type="button"
            onClick={onClick}
            className={`${styles.userItem} ${isSelected ? styles.userItemActive : ""}`}
            aria-pressed={isSelected}>
            <div className={styles.avatarWrapper}>
                <img
                    src={userOrRoom.type === 1 ? roomImg : userImg }
                    alt={userOrRoom.name}
                    className={styles.avatar}/>
                {userOrRoom.type === 0 && (
                    <span
                        className={`${styles.onlineIndicator} ${
                            userOrRoom.isOnline
                                ? styles.onlineIndicatorActive
                                : styles.onlineIndicatorOffline
                        }`}
                    />
                )}
            </div>

            <div className={styles.userInfo}>
                {isHost && <span className={styles.roomHostLabel}>Chủ phòng</span>}
                <div className={styles.userTopRow}>
                    <span className={styles.userNameGroup}>
                        <span className={`${styles.userName} ${userOrRoom.hasUnread ? styles.unread : ""}`}>{userOrRoom.name}</span>
                        {isCurrentUser && <span className={styles.currentUserLabel}>(bạn)</span>}
                    </span>
                    <span className={styles.messageTime}>{formatActionTime(userOrRoom.actionTime)}</span>
                </div>
                <p className={`${styles.lastMessage} ${userOrRoom.hasUnread ? styles.unread : ""}`}>{userOrRoom.lastMessage !== null ? userOrRoom.lastMessage : ""}</p>
            </div>
        </button>
    );
}