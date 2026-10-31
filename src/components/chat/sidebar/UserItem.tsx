import type {User} from "../../../types/chat/chat.ts";
import styles from "./styles/Sidebar.module.scss";

export default function UserItem({user}: {user: User}) {
    return (
        <button
            type="button"
            className={`${styles.userItem} ${
                user.isOnline ? styles.userItemActive : ""
            }`}>
            <div className={styles.avatarWrapper}>
                <img
                    src={user.avatar}
                    alt={user.name}
                    className={styles.avatar}/>
                {user.isOnline && <span className={styles.onlineIndicator} />}
            </div>

            <div className={styles.userInfo}>
                <div className={styles.userTopRow}>
                    <span className={styles.userName}>{user.name}</span>
                    <span className={styles.messageTime}>
                        {user.lastMessageTime}
                    </span>
                </div>

                <p className={styles.lastMessage}>{user.lastMessage}</p>
            </div>
        </button>
    );
}