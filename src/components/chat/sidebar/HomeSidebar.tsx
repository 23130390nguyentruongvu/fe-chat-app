import styles from "./styles/Sidebar.module.scss";
import {useAppSelector} from "../../../app/hooks.tsx";
import {SearchUserOrRoom} from "./SearchUser.tsx";
import UserOrRoomList from "./UserList.tsx";
import type {SidebarConversation} from "../../../types/chat/chat.ts";
import {useMemo} from "react";

export default function HomeSidebar() {
    const items = useAppSelector((state) => state.sidebarHome.items);
    const searchKeyword = useAppSelector((state) => state.sidebarHome.searchKeyword);
    const sidebarFilter = useAppSelector((state) => state.sidebarHome.sidebarFilter);

    //cache lại users để tránh lọc lại khi rerender
    const users = useMemo(() => {
        const lst: SidebarConversation[] = [];
        const keyword = searchKeyword.trim().toLowerCase();

        for (const item of items) {
            if (item.name.toLowerCase().includes(keyword)) {
                if (sidebarFilter === 'ALL') {
                    lst.push(item);
                } else if (sidebarFilter === 'PEOPLE' && item.type === 0) {
                    lst.push(item);
                } else if (sidebarFilter === 'ROOM' && item.type === 1) {
                    lst.push(item);
                }
            }
        }

        return lst;
    }, [items, searchKeyword, sidebarFilter]);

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
