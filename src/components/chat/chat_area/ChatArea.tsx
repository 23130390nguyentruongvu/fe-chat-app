import styles from './styles/ChatArea.module.scss';
import {ChatHeader} from './ChatHeader.tsx';
import {MessageList} from './MessageList.tsx';
import {ChatMessageInput} from './MessageInput.tsx';
import NoChatSelect from './NoChatSelect.tsx';
import UserOrRoomItem from "../sidebar/UserItem.tsx";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {useCallback, useEffect, useRef, useState} from "react";
import {wsService} from "../../../services/websocketService.ts";
import {WS_REQUEST_EVENTS} from "../../../types/websocket/requestResponse.ts";
import {addOptimisticMessage, clearPendingOutRoom, setRoomLeaveError, startLeavingRoom,} from "../../../slices/chat_area/chatAreaSlice.ts";
import {updateConversationRealtime} from "../../../slices/home/sidebarSlice.ts";
import {CALL_INVITE_PREFIX, generateCallInviteMessage, generateCallRoomID} from "../../../utils/zegoHelper.ts";
import {startCall} from "../../../slices/video-call/videoCallSlice.ts";

export default function ChatArea() {
    const dispatch = useAppDispatch();
    const {selection, messages, roomMembers, error, pendingOutRoomName} = useAppSelector(
        (state) => state.chatArea
    );
    const currentUser = useAppSelector((state) => state.auth.userName) || "";
    const lastOptimisticMessageId = useRef(0);
    const [membersPopupRoomName, setMembersPopupRoomName] = useState<string | null>(null);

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
    const handleLeaveRoom = useCallback(() => {
        if (selection?.type !== "ROOM" || pendingOutRoomName) {
            return;
        }

        if (!window.confirm(`Bạn có chắc chắn muốn rời khỏi phòng "${selection.name}" không?`)) {
            return;
        }

        dispatch(startLeavingRoom(selection.name));
        if (!wsService.send(WS_REQUEST_EVENTS.OUT_ROOM, {name: selection.name})) {
            dispatch(clearPendingOutRoom());
            dispatch(setRoomLeaveError("Không thể gửi yêu cầu rời phòng."));
        }
    }, [dispatch, pendingOutRoomName, selection]);

    const handleToggleMembersPopup = useCallback(() => {
        if (selection?.type !== "ROOM") {
            return;
        }

        setMembersPopupRoomName((currentRoomName) =>
            currentRoomName === selection.name ? null : selection.name
        );
    }, [selection]);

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

    const isMembersPopupOpen =
        isRoom && membersPopupRoomName === selection.name;
    const roomMemberItems = roomMembers.flatMap((member) => {
        if (!member.name) {
            return [];
        }

        return [{
            id: member.id,
            isHost: member.isHost,
            isCurrentUser: member.name === currentUser,
            userOrRoom: {
                name: member.name,
                type: 0 as const,
                actionTime: "",
                lastMessage: "",
                hasUnread: false,
            },
        }];
    });
    const targetName = targetSidebarItem?.name ?? selection.name;

    const handleSendMessage = (content: string) => {
        const sent = wsService.send(WS_REQUEST_EVENTS.SEND_CHAT, {
            type: isRoom ? "room" : "people",
            to: selection.name,
            mes: content,
        });
        if (!sent) return false;

        const createAt = new Date().toISOString();
        const id = Math.max(Date.now(), lastOptimisticMessageId.current + 1);
        lastOptimisticMessageId.current = id;
        const messageType = isRoom ? 1 : 0;

        dispatch(addOptimisticMessage({
            selection,
            message: {
                id,
                name: currentUser,
                to: selection.name,
                mes: content,
                createAt,
                type: messageType,
                localPending: true,
            },
        }));
        dispatch(updateConversationRealtime({
            name: selection.name,
            type: messageType,
            actionTime: createAt,
            lastMessage: content.startsWith(CALL_INVITE_PREFIX) ? "Video call" : content,
            hasUnread: false,
        }));
        return true;
    };

    const handleStartVideoCall = () => {
        if(!selection || !currentUser) return;

        const callType = selection.type === "ROOM" ? "ROOM" : "PEOPLE";
        const roomId = generateCallRoomID(callType, currentUser, selection.name);

        handleSendMessage(
            generateCallInviteMessage({
                callType: callType,
                caller: currentUser,
                roomID: roomId,
                target: selection.name,
            })
        );

        dispatch(
            startCall({
                callType: callType,
                roomID: roomId,
                callerName: currentUser,
                isCaller: true,
                targetName: selection.name,
            })
        )
    }

    return (
        <section className={styles.chatArea}>
            <ChatHeader
                name={targetName}
                isRoom={isRoom}
                isOnline={targetSidebarItem?.isOnline ?? false}
                memberCount={isRoom ? roomMembers.length : null}
                onLeaveRoom={handleLeaveRoom}
                onStartVideoCall={handleStartVideoCall}
                isLeavingRoom={pendingOutRoomName !== null}
                onToggleMembersPopup={handleToggleMembersPopup}
                isMembersPopupOpen={isMembersPopupOpen}
            />

            {isMembersPopupOpen && (
                <div
                    id="room-members-popup"
                    className={styles.membersPopup}
                    role="dialog"
                    aria-label={`Thành viên phòng ${selection.name}`}>
                    <div className={styles.membersPopupHeader}>
                        <h2 className={styles.membersPopupTitle}>Thành viên</h2>
                        <p className={styles.membersPopupCount}>
                            {roomMembers.length} thành viên
                        </p>
                    </div>
                    <div className={styles.membersPopupList}>
                        {roomMemberItems.map(({id, userOrRoom, isHost, isCurrentUser}) => (
                            <UserOrRoomItem
                                key={id}
                                userOrRoom={userOrRoom}
                                isHost={isHost}
                                isCurrentUser={isCurrentUser}
                            />
                        ))}
                    </div>
                </div>
            )}

            {error && <div className={styles.errorBanner}>{error}</div>}
            <MessageList messages={messages} currentUser={currentUser} isRoom={isRoom}/>

            <ChatMessageInput
                targetName={targetName}
                onSendMessage={handleSendMessage}
            />
        </section>
    );
}