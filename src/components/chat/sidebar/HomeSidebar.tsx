import styles from "./styles/Sidebar.module.scss";
import {useAppSelector} from "../../../app/hooks.tsx";
import {SearchUser} from "./SearchUser.tsx";
import UserList from "./UserList.tsx";

export default function HomeSidebar() {
    const users = useAppSelector(
        (state) => state.sidebarHome.users
    );

    return (
        <aside className={styles.sidebar} aria-label="Danh sách hội thoại">
            <SidebarHeader/>

            <SearchUser/>

            <UserList users={users}/>
        </aside>
    );
}

function SidebarHeader() {
    return (
        <div className={styles.sidebarHeader}>
            <div className={styles.headerTitle}>
                <h2>Tin nhắn</h2>
                <span className={styles.headerSubtitle}>Lịch sử trò chuyện</span>
            </div>
        </div>
    );
}
