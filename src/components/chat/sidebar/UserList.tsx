import type {SidebarConversation} from "../../../types/chat/chat.ts";
import styles from "./styles/Sidebar.module.scss";
import UserOrRoomItem from "./UserItem.tsx";
import {useEffect} from "react";
import {useDispatch} from "react-redux";
import {wsService} from "../../../services/websocketService.ts";
import { WS_REQUEST_EVENTS } from "../../../types/websocket/requestResponse.ts";

interface UserOrRoomListProps {
    items: SidebarConversation[];
    isLoading: boolean;
    searchKeyword: string;
}

export default function UserOrRoomList({isLoading, items}: UserOrRoomListProps) {
    const dispatch = useDispatch();

    useEffect(() => {
        wsService.send(WS_REQUEST_EVENTS.GET_USER_LIST, {});
    }, [dispatch]);

    return (
        <div className={styles.userList}>
            <div className={styles.listHeading}>
                <span>Số lượng tin nhắn: {items.length}</span>
            </div>

            {isLoading
                ? (<p>Đang tải danh sách...</p>)
                : items.length > 0
                        ? (items.map((item) => (
                                <UserOrRoomItem key={`${item.type}-${item.name}`} userOrRoom={item} />))
                            )
                        : (<p>Không tìm thấy cuộc trò chuyện nào.</p>)
            }
        </div>
    );
}