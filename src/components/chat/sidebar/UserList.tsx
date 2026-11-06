import type {User} from "../../../types/chat/chat.ts";
import styles from "./styles/Sidebar.module.scss";
import UserItem from "./UserItem.tsx";

export default function UserList({users}: {users: User[]}) {
    return (
        <div className={styles.userList}>
            <div className={styles.listHeading}>
                <span>ALL MESSAGES</span>
            </div>

            {users.map((user) => (
                <UserItem key={user.id} user={user} />
            ))}
        </div>
    );
}