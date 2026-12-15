import styles from './styles/ChatArea.module.scss';
import {ChatHeader} from './ChatHeader.tsx';
import {MessageList} from './MessageList.tsx';
import {ChatMessageInput} from './MessageInput.tsx';
import NoChatSelect from './NoChatSelect.tsx';
import UserOrRoomItem from "../sidebar/UserItem.tsx";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {wsService} from "../../../services/websocketService.ts";
import {WS_REQUEST_EVENTS} from "../../../types/websocket/requestResponse.ts";
import {
    addOptimisticMessage,
    clearPendingOutRoom,
    setRoomLeaveError,
    startLeavingRoom, startLoadMore,
} from "../../../slices/chat_area/chatAreaSlice.ts";
import {getAvatarKey, mergeAvatars, updateConversationRealtime} from "../../../slices/home/sidebarSlice.ts";
import {CALL_INVITE_PREFIX, generateCallInviteMessage, generateCallRoomID} from "../../../utils/zegoHelper.ts";
import {startCall} from "../../../slices/video-call/videoCallSlice.ts";
import {type UploadingTask, UploadProgressPopup} from "../../common/UploadProgressPopup.tsx";
import {uploadMediaToCloudinary} from "../../../services/cloudinaryService.ts";
import {decryptMediaPayload, encryptMediaPayload} from "../../../utils/mediaCryptoHelper.ts";
import type {SendChatPayload} from "../../../types/websocket/payload.ts";
import type {ChatMessage} from "../../../types/chat/chat.ts";
import {createStickerMessage, parseStickerMessage, type StickerItem,} from "../../../utils/stickerHelper.ts";
import {ChatInfoSidebar, type SharedMediaItem} from "./ChatInfoSidebar.tsx";

export default function ChatArea() {
    const dispatch = useAppDispatch();
    const {selection, messages, roomMembers, error, pendingOutRoomName, page, hasMore, isLoading} = useAppSelector(
        (state) => state.chatArea
    );
    const currentUser = useAppSelector((state) => state.auth.userName) || "";
    const isOpenVideoChat = useAppSelector((state) => state.videoCall.isOpen);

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
    const targetAvatarUrl = useAppSelector((state) => {
        if (!selection) return undefined;
        const typeNum: 0 | 1 = selection.type === "ROOM" ? 1 : 0;
        return (
            targetSidebarItem?.avatarUrl ??
            state.sidebarHome.avatarsByUsername[getAvatarKey(selection.name, typeNum)]
        );
    });

    const lastOptimisticMessageId = useRef(0);

    const [membersPopupRoomName, setMembersPopupRoomName] = useState<string | null>(null);
    const [isMessageSearchOpen, setIsMessageSearchOpen] = useState(false);
    const [messageSearchQuery, setMessageSearchQuery] = useState("");
    const [activeMessageSearchIndex, setActiveMessageSearchIndex] = useState(0);
    const [messageSearchPositionInput, setMessageSearchPositionInput] = useState<string | null>(null);
    const [isInfoSidebarOpen, setIsInfoSidebarOpen] = useState(false);
    const [focusedMessageId, setFocusedMessageId] = useState<number | null>(null);
    //quan li cac task upload dang dang co trong chat hien tai
    const [uploadingTasks, setUploadingTasks] = useState<UploadingTask[]>([]);

    const isRoom = selection ? selection.type === "ROOM" : false;
    const isRoomHost = useMemo(
        () => isRoom && roomMembers.some((member) => member.isHost && member.name === currentUser),
        [isRoom, roomMembers, currentUser]
    );

    const normalizedMessageSearchQuery = isMessageSearchOpen
        ? messageSearchQuery.trim().toLowerCase()
        : "";
    const matchingMessages = useMemo(() => {
        if (!normalizedMessageSearchQuery) {
            return [];
        }

        return messages.filter((message) =>
            message.name.toLowerCase().includes(normalizedMessageSearchQuery) ||
            message.mes.toLowerCase().includes(normalizedMessageSearchQuery)
        );
    }, [messages, normalizedMessageSearchQuery]);
    const matchingMessageIds = useMemo(
        () => new Set(matchingMessages.map((message) => message.id)),
        [matchingMessages]
    );
    const currentMessageSearchIndex = matchingMessages.length
        ? Math.min(activeMessageSearchIndex, matchingMessages.length - 1)
        : 0;
    const activeMessageSearchId =
        matchingMessages[currentMessageSearchIndex]?.id ?? null;

    //loc ra cac tin nhan lien quan den media
    const currentConversationMedia = useMemo<SharedMediaItem[]>(() => {
        const list: SharedMediaItem[] = [];
        for (const msg of messages) {
            const payload = decryptMediaPayload(msg.mes);
            if (!payload) continue;
            list.push({
                messageId: msg.id,
                sender: msg.name,
                createAt: msg.createAt,
                mediaType: payload.mediaType,
                url: payload.url,
                fileName: payload.fileName,
                fileSize: payload.fileSize,
            });
        }
        return list;
    }, [messages]);

    //load phan trang tin nhan
    const handleLoadMoreMessages = useCallback(() => {
        if (!selection || isLoading || !hasMore) return;
        dispatch(startLoadMore());
        wsService.send(
            isRoom ? WS_REQUEST_EVENTS.CHAT_ROOM_GET_MES : WS_REQUEST_EVENTS.CHAT_PEOPLE_GET_MES,
            {name: selection.name, page: page + 1}
        );
    }, [selection, isLoading, hasMore, page, dispatch, isRoom]);

    //chuyen den tin nhan cua media message item
    const handleNavigateToMessage = (messageId: number) => {
        setFocusedMessageId(messageId);
        if (window.innerWidth < 992) setIsInfoSidebarOpen(false);
    };

    //Callbacks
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

    const handleUploadAndSendFile = useCallback(async (file: File) => {
        if (!selection.name || !selection.type) return;

        //snapshot lai du lieu nay de chay lai khi upload xong
        const targetName = selection.name;
        const targetType = selection.type;
        const targetKey = `${targetType}:${targetName}`;
        const taskId = `upload_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

        setUploadingTasks((tasksPrev) => [
            ...tasksPrev,
            {id: taskId, fileName: file.name, progress: 0, targetKey: targetKey}
        ]);

        try {
            const uploadResult = await uploadMediaToCloudinary(file, (percent) => {
                //cap nhat lai percent cho task xac dinh
                setUploadingTasks((tasksPrev) =>
                    tasksPrev.map(
                        (task) => (task.id === taskId ? {...task, progress: percent} : task)
                    )
                );
            });

            //ma hoa tin nhan
            const encryptedMessage = encryptMediaPayload({
                mediaType: uploadResult.mediaType,
                url: uploadResult.url,
                fileName: uploadResult.fileName,
                fileSize: uploadResult.fileSize,
            });

            //gui tin nhan
            const type = targetType === "ROOM" ? "room" : "people";
            wsService.send<SendChatPayload>(WS_REQUEST_EVENTS.SEND_CHAT, {
                type: type,
                to: targetName,
                mes: encryptedMessage,
            });

            const actionTime = new Date().toISOString().replace("T", " ").slice(0, 19);
            const localMsg: ChatMessage = {
                id: Date.now(),
                name: currentUser,
                to: targetName,
                type: targetType === "ROOM" ? 1 : 0,
                mes: encryptedMessage,
                createAt: actionTime,
                localPending: false
            };

            if (targetName === selection.name)
                dispatch(
                    addOptimisticMessage({
                        selection: {name: targetName, type: targetType},
                        message: localMsg
                    })
                );

            dispatch(
                updateConversationRealtime({
                    name: targetName,
                    actionTime: actionTime,
                    type: targetType === "ROOM" ? 1 : 0,
                    lastMessage: `Bạn: ${uploadResult.mediaType === "video" ? "[Video]" : "[Media]"}`,
                    hasUnread: selection.name !== targetName,
                })
            );
        } catch (err) {
            console.log(err);
        } finally {
            setUploadingTasks(
                (tasksPrev) => tasksPrev.filter((task) => task.id !== taskId)
            );
        }
    }, [selection, currentUser, dispatch]);

    //loc cac task upload cho phong hien tai duoc selected
    const currentRoomTasks = useMemo(() => {
        if (!selection) return [];
        const currentKey = `${selection.type}:${selection.name}`;
        return uploadingTasks.filter((task) => task.targetKey === currentKey);
    }, [uploadingTasks, selection]);

    //useEffects
    //tai trang dau tien khi mo man hinnh chat
    useEffect(() => {
        if (!selection) return;
        //thuc hien load trang dau tien
        wsService.send(isRoom ? WS_REQUEST_EVENTS.CHAT_ROOM_GET_MES : WS_REQUEST_EVENTS.CHAT_PEOPLE_GET_MES, {
            name: selection.name,
            page: 1,
        });
        console.log("Send load: " + selection.name);
    }, [isRoom, selection]);

    useEffect(() => {
        if (focusedMessageId === null) return;
        const timer = window.setTimeout(() => setFocusedMessageId(null), 2000);
        return () => window.clearTimeout(timer);
    }, [focusedMessageId]);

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
    }).sort((a, b) => Number(b.isHost) - Number(a.isHost));
    const targetName = targetSidebarItem?.name ?? selection.name;
    const handleMessageSearchNavigation = (direction: -1 | 1) => {
        setMessageSearchPositionInput(null);
        setActiveMessageSearchIndex((currentIndex) => {
            const resultCount = matchingMessages.length;
            if (!resultCount) {
                return 0;
            }

            const boundedIndex = Math.min(currentIndex, resultCount - 1);
            return (boundedIndex + direction + resultCount) % resultCount;
        });
    };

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
            lastMessage: `Bạn: ${parseStickerMessage(content) ? "[Sticker]" : content.startsWith(CALL_INVITE_PREFIX) ? "[Video]" : content}`,
            hasUnread: false,
        }));
        return true;
    };

    const handleSendSticker = (sticker: StickerItem) =>
        handleSendMessage(createStickerMessage(sticker));
    const handleStartVideoCall = () => {
        if (!selection || !currentUser) return;

        if(isOpenVideoChat) {
            alert("Vui lòng rời khỏi cuộc trò chuyện video trước khi gọi video mới!");
            return;
        }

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
                avatarUrl={targetAvatarUrl}
                isRoomHost={isRoomHost}
                onRoomAvatarUpdated={(newUrl) => {
                    if (selection) {
                        dispatch(mergeAvatars({[getAvatarKey(selection.name, 1)]: newUrl}));
                    }
                }}
                memberCount={isRoom ? roomMembers.length : null}
                onLeaveRoom={handleLeaveRoom}
                onStartVideoCall={handleStartVideoCall}
                isLeavingRoom={pendingOutRoomName !== null}
                onToggleMembersPopup={handleToggleMembersPopup}
                isMembersPopupOpen={isMembersPopupOpen}
                onToggleMessageSearch={() => {
                    setIsMessageSearchOpen((isOpen) => !isOpen);
                    setMessageSearchPositionInput(null);
                }}
                isMessageSearchOpen={isMessageSearchOpen}
                onToggleInfoSidebar={() => setIsInfoSidebarOpen((prev) => !prev)}
                isInfoSidebarOpen={isInfoSidebarOpen}
            />

            {isMessageSearchOpen && (
                <section
                    id="message-search-panel"
                    className={styles.messageSearchPanel}
                    aria-label="Tìm kiếm tin nhắn">
                    <input
                        type="search"
                        className={styles.messageSearchInput}
                        value={messageSearchQuery}
                        onChange={(event) => {
                            setMessageSearchQuery(event.target.value);
                            setActiveMessageSearchIndex(0);
                            setMessageSearchPositionInput(null);
                        }}
                        placeholder="Tên người gửi hoặc nội dung tin nhắn"
                        aria-label="Tên người gửi hoặc nội dung tin nhắn"
                    />
                    <div className={styles.messageSearchControls}>
                        <button
                            type="button"
                            className={styles.messageSearchNavButton}
                            aria-label="Kết quả trước"
                            title="Kết quả trước"
                            disabled={!matchingMessages.length}
                            onClick={() => handleMessageSearchNavigation(-1)}>
                            <i className="fa-solid fa-chevron-up" />
                        </button>
                        <div className={styles.messageSearchCount} aria-live="polite">
                            <input
                                type="number"
                                className={styles.messageSearchPosition}
                                aria-label="Vị trí kết quả tìm kiếm"
                                min={1}
                                max={matchingMessages.length || undefined}
                                step={1}
                                value={matchingMessages.length
                                    ? messageSearchPositionInput ?? String(currentMessageSearchIndex + 1)
                                    : "0"}
                                disabled={!matchingMessages.length}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setMessageSearchPositionInput(value);
                                    const position = Number(value);
                                    if (
                                        value &&
                                        Number.isInteger(position) &&
                                        position >= 1 &&
                                        position <= matchingMessages.length
                                    ) {
                                        setActiveMessageSearchIndex(position - 1);
                                    }
                                }}
                                onBlur={() => setMessageSearchPositionInput(null)}
                            />
                            <span>/{matchingMessages.length}</span>
                        </div>
                        <button
                            type="button"
                            className={styles.messageSearchNavButton}
                            aria-label="Kết quả tiếp theo"
                            title="Kết quả tiếp theo"
                            disabled={!matchingMessages.length}
                            onClick={() => handleMessageSearchNavigation(1)}>
                            <i className="fa-solid fa-chevron-down" />
                        </button>
                    </div>
                </section>
            )}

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
                                showOnlineStatus={false}
                            />
                        ))}
                    </div>
                </div>
            )}

            {error && <div className={styles.errorBanner}>{error}</div>}
            <div className={styles.chatWorkspace}>
                <div className={styles.chatMainColumn}>
                    <MessageList
                        messages={messages}
                        currentUser={currentUser}
                        isRoom={isRoom}
                        searchResultIds={matchingMessageIds}
                        activeSearchResultId={activeMessageSearchId ?? focusedMessageId}
                        searchQuery={messageSearchQuery}
                        onLoadMore={handleLoadMoreMessages}
                    />
                    <UploadProgressPopup tasks={currentRoomTasks} />
                    <ChatMessageInput
                        targetName={targetName}
                        onSendMessage={handleSendMessage}
                        onMediaSelect={handleUploadAndSendFile}
                        onSendSticker={handleSendSticker}
                    />
                </div>

                <ChatInfoSidebar
                    isOpen={isInfoSidebarOpen}
                    onClose={() => setIsInfoSidebarOpen(false)}
                    conversationTitle={targetName}
                    mediaItems={currentConversationMedia}
                    hasMore={hasMore}
                    isLoading={isLoading}
                    onLoadMore={handleLoadMoreMessages}
                    onNavigateToMessage={handleNavigateToMessage}
                />
            </div>
        </section>
    );
}