import styles from "./styles/Sidebar.module.scss";
import {useAppSelector} from "../../../app/hooks.tsx";
import {SearchUserOrRoom} from "./SearchUser.tsx";
import UserOrRoomList from "./UserList.tsx";

export default function HomeSidebar() {
    const users = useAppSelector(
        (state) => state.sidebarHome.items
    );

    return (
        <aside className={styles.sidebar} aria-label="Danh sách hội thoại">
            <SidebarHeader/>

            <SearchUserOrRoom/>

            <UserOrRoomList items={users} isLoading={false} searchKeyword={""}/>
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
