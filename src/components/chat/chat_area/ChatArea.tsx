import styles from './styles/ChatArea.module.scss';
import {ChatHeader} from './ChatHeader.tsx';
import {MessageList} from './MessageList.tsx';
import {ChatMessageInput} from './MessageInput.tsx';
import NoChatSelect from './NoChatSelect.tsx';
import {useAppSelector} from "../../../app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "../../../websocketService.ts";
import {WS_REQUEST_EVENTS} from "../../../types/websocket/requestResponse.ts";

export default function ChatArea() {
    const {selection, messages, roomMembers, error} = useAppSelector(
        (state) => state.chatArea
    );
    const currentUser = useAppSelector((state) => state.auth.userName) || "";

    //lay ra user hoac room tu sidebar home chua danh sach room hoac user
    const targetSidebarItem = useAppSelector(
        (state) =>
            state.sidebarHome.items.find(
                (item) =>
                    selection &&
                    item.name === selection.name &&
                    ((selection.type === "ROOM" && item.type === 1) ||
                        (selection.type === "PEOPLE" && item.type === 0))
            )
    );
    const isRoom = selection ? selection.type === "ROOM" : false;

    useEffect(() => {
        if (!selection) return;
        //thuc hien load trang dau tien
        wsService.send(isRoom ? WS_REQUEST_EVENTS.CHAT_ROOM_GET_MES : WS_REQUEST_EVENTS.CHAT_PEOPLE_GET_MES, {
            name: selection.name,
            page: 1,
        });
        console.log("Send load: " + selection.name);
    }, [isRoom, selection]);

    if (!selection) {
        return <NoChatSelect/>;
    }

    const handleSendMessage = (content: string) => {
        wsService.send(WS_REQUEST_EVENTS.SEND_CHAT, {
            type: isRoom ? "room" : "people",
            to: selection.name,
            mes: content,
        });
    };
    console.log("render: " + messages)

    return (
        <section className={styles.chatArea}>
            <ChatHeader
                name={targetSidebarItem.name}
                isRoom={isRoom}
                isOnline={targetSidebarItem.isOnline ?? false}
                memberCount={isRoom ? roomMembers.length : null}
            />

            {error ? (
                <div className={styles.errorBanner}>{error}</div>
            ) : (
                <MessageList
                    messages={messages}
                    currentUser={currentUser}
                    isRoom={isRoom}
                />
            )}

            <ChatMessageInput
                targetName={targetSidebarItem.name}
                onSendMessage={handleSendMessage}
            />
        </section>
    );
}