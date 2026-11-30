import styles from "./styles/Sidebar.module.scss";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {SearchUserOrRoom} from "./SearchUser.tsx";
import UserOrRoomList from "./UserList.tsx";
import type {SidebarConversation} from "../../../types/chat/chat.ts";
import {useEffect, useMemo} from "react";
import {
    setSidebarFilter,
    updateUserOnlineStatus,
    type SidebarFilter,
} from "../../../slices/home/sidebarSlice.ts";
import {wsService} from "../../../services/websocketService.ts";
import {DiscoverPanel} from "./DiscoverPanel.tsx";

export default function HomeSidebar() {
    const dispatch = useAppDispatch();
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

    const peopleNames = useMemo(
        () => items.filter((item) => item.type === 0).map((item) => item.name).join("\u001f"),
        [items]
    );

    useEffect(() => {
        const peopleNamesList = peopleNames
            ? peopleNames.split("\u001f")
            : [];

        const checkOnlineStatus = () => {
            peopleNamesList.forEach((name) => {
                void wsService.checkUserOnline(name).then((isOnline) => {
                    dispatch(updateUserOnlineStatus({name, isOnline}));
                }).catch(() => {
                    dispatch(updateUserOnlineStatus({name, isOnline: false}));
                });
            });
        };

        checkOnlineStatus();
        const intervalId = window.setInterval(checkOnlineStatus, 10_000);

        return () => window.clearInterval(intervalId);
    }, [dispatch, peopleNames]);

    return (
        <aside className={styles.sidebar} aria-label="Danh sách hội thoại">
            <SidebarHeader/>
            <DiscoverPanel />
            <SearchUserOrRoom/>
            <ConversationFilters activeFilter={sidebarFilter} onChange={(filter) => dispatch(setSidebarFilter(filter))}/>
            <UserOrRoomList items={users} isLoading={false} searchKeyword={""}/>
        </aside>
    );
}

interface ConversationFiltersProps {
    activeFilter: SidebarFilter;
    onChange: (filter: SidebarFilter) => void;
}

function ConversationFilters({activeFilter, onChange}: ConversationFiltersProps) {
    const filters: Array<{label: string; value: SidebarFilter}> = [
        {label: "ALL", value: "ALL"},
        {label: "ROOM", value: "ROOM"},
        {label: "PEOPLE", value: "PEOPLE"},
    ];

    return (
        <div className={styles.filterGroup} role="group" aria-label="Lọc cuộc trò chuyện">
            {filters.map((filter) => (
                <button
                    key={filter.value}
                    type="button"
                    className={`${styles.filterButton} ${
                        activeFilter === filter.value ? styles.filterButtonActive : ""
                    }`}
                    onClick={() => onChange(filter.value)}
                    aria-pressed={activeFilter === filter.value}
                >
                    {filter.label}
                </button>
            ))}
        </div>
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
