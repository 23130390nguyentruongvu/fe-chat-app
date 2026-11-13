import type {SidebarConversation} from "../../../types/chat/chat.ts";
import styles from "./styles/Sidebar.module.scss";
import roomImg from "../../../assets/room.png";
import userImg from "../../../assets/people.png";

export default function UserOrRoomItem({userOrRoom}: {userOrRoom: SidebarConversation}) {
    return (
        <button
            type="button"
            className={`${styles.userItem} ${
                userOrRoom.isOnline ? styles.userItemActive : ""
            }`}>
            <div className={styles.avatarWrapper}>
                <img
                    src={userOrRoom.type === 1 ? roomImg : userImg }
                    alt={userOrRoom.name}
                    className={styles.avatar}/>
                {userOrRoom.isOnline && <span className={styles.onlineIndicator} />}
            </div>

            <div className={styles.userInfo}>
                <div className={styles.userTopRow}>
                    <span className={styles.userName}>{userOrRoom.name}</span>
                </div>

                <p className={styles.lastMessage}>{userOrRoom.lastMessage !== null ? userOrRoom.lastMessage : ""}</p>
            </div>
        </button>
    );
}