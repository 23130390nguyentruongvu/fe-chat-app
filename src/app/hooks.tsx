import {type TypedUseSelectorHook, useDispatch, useSelector} from "react-redux";
import {store, type AppDispatch, type RootState} from "./store.tsx";
import {useEffect} from "react";
import {wsService} from "../services/websocketService.ts";
import {
    AUTH_STATUS,
    authFailed,
    authSucceeded,
    registrationFailed,
    registrationSucceeded, setCurrentUserAvatar,
} from "../slices/auth/authSlice.ts";
import {clearAuthSession, saveAuthSession} from "../utils/authSessionStorage.ts";
import type {
    CheckUserOnlineOrExistData,
    ChatWithRoomSuccessData,
    ChatWithUserData,
    CreateJoinRoomSuccessData,
    LoginResponseData,
    OutRoomSuccessData,
    SendChatSuccessData,
    UserOrRoomData,
} from "../types/websocket/payload.ts";
import {
    getAvatarKey, mergeAvatars,
    removeConversation,
    setUserOrRoomList,
    updateConversationRealtime,
} from "../slices/home/sidebarSlice.ts";
import {WS_RESPONSE_EVENTS, WS_RESPONSE_STATUS} from "../types/websocket/requestResponse.ts";
import {
    receiveMessagesPage,
    receiveRealtimeMessage,
    clearPendingOutRoom,
    clearSelectedChat,
    selectChat,
    setChatAreaError,
    setRoomLeaveError,
    type RoomMember,
} from "../slices/chat_area/chatAreaSlice.ts";
import {
    clearTargetName,
    doneRequest,
    failedRequest,
} from "../slices/home/discoverSlice.ts";
import {formatActionTime} from "../utils/FormatDateUtils.ts";
import {CALL_INVITE_PREFIX} from "../utils/zegoHelper.ts";
import {decryptMediaPayload, MEDIA_ENC_PREFIX} from "../utils/mediaCryptoHelper.ts";
import {parseStickerMessage} from "../utils/stickerHelper.ts";
import {getAvatarsByUsernames} from "../services/firebaseService.ts";

const formatLastMessage = (data: SendChatSuccessData, currentUser: string | null): string => {
    let messagePreview = data.mes;

    if (parseStickerMessage(data.mes)) {
        messagePreview = "[Sticker]";
    } else if (data.mes.startsWith(CALL_INVITE_PREFIX)) {
        messagePreview = "[Video]";
    } else if (data.mes.startsWith(MEDIA_ENC_PREFIX)) {
        messagePreview = decryptMediaPayload(data.mes)?.mediaType === "video" ? "[Video]" : "[Media]";
    }
    const senderLabel = currentUser
    && data.name.trim().toLowerCase() === currentUser.trim().toLowerCase() ? "Bạn" : data.name;
    return `${senderLabel}: ${messagePreview}`;
};

//loc ra cac key (user/room-type) de check neu user/room nao chua co anh thi
//them vao keysToFetch de goi len firestore
const syncMissingAvatars = (
    targets: Array<{ name: string; type: 0 | 1 }>,
    currentUserToSync?: string | null
) => {
    const cached = store.getState().sidebarHome.avatarsByUsername;
    const keysToFetch = new Set<string>();

    targets.forEach(({name, type}) => {
        const clean = name.trim();
        if (!clean) return;
        const key = getAvatarKey(clean, type);
        if (!cached[key]) {
            keysToFetch.add(key);
        }
    });

    if (currentUserToSync) {
        const selfKey = getAvatarKey(currentUserToSync, 0);
        if (!cached[selfKey]) {
            keysToFetch.add(selfKey);
        }
    }

    if (keysToFetch.size === 0) return;

    getAvatarsByUsernames(Array.from(keysToFetch)).then((avatarMap) => {
        if (
            currentUserToSync &&
            store.getState().auth.userName !== currentUserToSync
        ) return;

        if (Object.keys(avatarMap).length > 0) {
            store.dispatch(mergeAvatars(avatarMap));
            if (currentUserToSync) {
                const selfUrl = avatarMap[getAvatarKey(currentUserToSync, 0)];
                if (selfUrl) {
                    store.dispatch(setCurrentUserAvatar(selfUrl));
                }
            }
        }
    });
};

//Lấy ra dispatch đúng kiểu của app
export const useAppDispatch = () => useDispatch<AppDispatch>();

//Dùng đêr tại nơi sử dụng ta có thể gọi ra các state hợp lệ của app hiện tại, dung kieu app
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useWebsocketServiceSubscriber = () => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        //Auth
        const handleSuccess = (
            expectedStatus: typeof AUTH_STATUS.LOADING | typeof AUTH_STATUS.RESTORING,
            reLoginCode: string
        ) => {
            const authState = store.getState().auth;
            if (authState.status !== expectedStatus) return;

            const userName = authState.userName;
            if (!userName) {
                clearAuthSession();
                dispatch(authFailed('Không tìm thấy tên người dùng trong phiên đăng nhập.'));
                return;
            }

            saveAuthSession(userName, reLoginCode);
            dispatch(authSucceeded({userName, reLoginCode}));
        };

        const handleFailure = (
            expectedStatus: typeof AUTH_STATUS.LOADING | typeof AUTH_STATUS.RESTORING,
            message: string
        ) => {
            if (store.getState().auth.status !== expectedStatus) return;
            clearAuthSession();
            dispatch(authFailed(message));
        };

        const loginUnsubscribe = wsService.listenResponseEvent<LoginResponseData>(
            WS_RESPONSE_EVENTS.LOGIN,
            (response) => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    handleSuccess(AUTH_STATUS.LOADING, response.data.RE_LOGIN_CODE);
                    return;
                }
                handleFailure(AUTH_STATUS.LOADING, response.mes);
            },
        );
        const reLoginUnsubscribe = wsService.listenResponseEvent<LoginResponseData>(
            WS_RESPONSE_EVENTS.RE_LOGIN,
            (response) => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    handleSuccess(AUTH_STATUS.RESTORING, response.data.RE_LOGIN_CODE);
                    return;
                }
                handleFailure(AUTH_STATUS.RESTORING, response.mes);
            },
        );

        const unsubscribeCheckUserExist = wsService.listenResponseEvent<CheckUserOnlineOrExistData>(
            WS_RESPONSE_EVENTS.CHECK_USER_EXIST,
            (response) => {
                if (response.status !== WS_RESPONSE_STATUS.SUCCESS) {
                    dispatch(failedRequest(response.mes));
                    return;
                }

                const targetName = store.getState().discoverSidebar.targetName.trim();
                if (!response.data.status) {
                    dispatch(failedRequest("Người dùng không tồn tại."));
                    return;
                }

                dispatch(updateConversationRealtime({
                    name: targetName,
                    type: 0,
                    actionTime: new Date().toISOString(),
                    lastMessage: "",
                    hasUnread: false,
                    isOnline: false,
                }));
                //Load anh cua user khi ta tim kiem ban chat
                syncMissingAvatars([{ name: targetName, type: 0 }]);
                dispatch(selectChat({name: targetName, type: "PEOPLE"}));
                dispatch(doneRequest());
                dispatch(clearTargetName());
            },
        );

        const unsubscribeJoinRoom = wsService.listenResponseEvent<CreateJoinRoomSuccessData>(
            WS_RESPONSE_EVENTS.JOIN_ROOM,
            (response) => {
                if (response.status !== WS_RESPONSE_STATUS.SUCCESS) {
                    dispatch(failedRequest(response.mes));
                    return;
                }
                const roomName = response.data.name;
                dispatch(updateConversationRealtime({
                    name: roomName,
                    type: 1,
                    actionTime: new Date().toISOString(),
                    lastMessage: "",
                    hasUnread: false,
                }));

                syncMissingAvatars([{ name: roomName, type: 1 }]);
                dispatch(selectChat({name: roomName, type: "ROOM"}));
                dispatch(doneRequest());
                dispatch(clearTargetName());
            },
        );

        const unsubscribeCreateRoom = wsService.listenResponseEvent<CreateJoinRoomSuccessData>(
            WS_RESPONSE_EVENTS.CREATE_ROOM,
            (response) => {
                if (response.status !== WS_RESPONSE_STATUS.SUCCESS) {
                    dispatch(failedRequest(response.mes));
                    return;
                }
                const roomName = response.data.name;
                dispatch(updateConversationRealtime({
                    name: roomName,
                    type: 1,
                    actionTime: new Date().toISOString(),
                    lastMessage: "",
                    hasUnread: false,
                }));
                syncMissingAvatars([{ name: roomName, type: 1 }]);
                dispatch(selectChat({name: roomName, type: "ROOM"}));
                dispatch(doneRequest());
                dispatch(clearTargetName());
            },
        );

        const unsubscribeOutRoom = wsService.listenResponseEvent<OutRoomSuccessData>(
            WS_RESPONSE_EVENTS.OUT_ROOM,
            (response) => {
                const {pendingOutRoomName, selection} = store.getState().chatArea;
                if (!pendingOutRoomName) {
                    console.error("Nhận được phản hồi rời phòng nhưng không có yêu cầu đang chờ.");
                    return;
                }

                if (response.status !== WS_RESPONSE_STATUS.SUCCESS) {
                    dispatch(setRoomLeaveError(response.mes));
                    dispatch(clearPendingOutRoom());
                    return;
                }

                dispatch(removeConversation({name: pendingOutRoomName, type: 1}));
                if (selection?.type === "ROOM" && selection.name === pendingOutRoomName) {
                    dispatch(clearSelectedChat());
                } else {
                    dispatch(clearPendingOutRoom());
                }
            },
        );

        const unsubscribeRegister = wsService.listenResponseEvent<string>(
            WS_RESPONSE_EVENTS.REGISTER,
            (response) => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    dispatch(registrationSucceeded(response.data));
                    return;
                }

                dispatch(registrationFailed(response.mes));
            }
        );

        const unsubscribeLogout = wsService.listenResponseEvent<unknown>(
            WS_RESPONSE_EVENTS.LOGOUT,
            (response) => {
                if (response.status === WS_RESPONSE_STATUS.ERROR) {
                    console.error('Đăng xuất thất bại:', response.mes);
                }
            }
        );

        //Chat
        const listenGetUserLst = wsService.listenResponseEvent<UserOrRoomData[]>(
            WS_RESPONSE_EVENTS.GET_USER_LIST,
            response => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    const conversations = response.data.map((conversation) => ({
                        ...conversation,
                        actionTime: formatActionTime(conversation.actionTime),
                    }));
                    dispatch(setUserOrRoomList(conversations));

                    //Lay cac anh tu user/room duoc load ve
                    const currentUser = store.getState().auth.userName;
                    syncMissingAvatars(
                        conversations.map((c) => ({ name: c.name, type: c.type })),
                        currentUser
                    );
                }
            }
        );

        //nghe lich su tin nhan cho room/user
        const unsubGetMes = wsService.listenResponseEvent<ChatWithUserData[]>
        (WS_RESPONSE_EVENTS.CHAT_PEOPLE_GET_MES, (response) => {
            if (response.status === "success" && response.data) {
                //neu data troong response la array tuc no la danh sach
                //message cua user
                if (Array.isArray(response.data)) {
                    const selection = store.getState().chatArea.selection;
                    const belongsToSelection = response.data.length === 0 || response.data.some(
                        (message) => message.name === selection?.name || message.to === selection?.name
                    );
                    if (!selection || selection.type !== "PEOPLE" || !belongsToSelection) {
                        return;
                    }
                    dispatch(receiveMessagesPage({messages: response.data}));
                }
            } else if (response.status === 'error') {
                dispatch(setChatAreaError(response.mes))
            }
        });

        //lang nghe loi trong qua trinh goi lay ds tin nhan cua room hoac user
        const unsubGetRoom = wsService.listenResponseEvent<ChatWithRoomSuccessData>(
            WS_RESPONSE_EVENTS.CHAT_ROOM_GET_MES,
            (response) => {
                if (response.status === "error") {
                    dispatch(setChatAreaError(response.mes));
                } else if (response.status === 'success') {
                    const selection = store.getState().chatArea.selection;
                    const responseBelongsToSelection =
                        selection?.type === "ROOM" &&
                        (response.data.name === selection.name ||
                            response.data.chatData.some((message) => message.to === selection.name));
                    if (!responseBelongsToSelection) {
                        return;
                    }
                    const roomMembers: RoomMember[] = response.data.userList.map<RoomMember>((item) => {
                        return {
                            ...item,
                            isHost: response.data.own === item.name
                        }
                    });
                    dispatch(
                        receiveMessagesPage({
                            messages: response.data.chatData,
                            members: roomMembers,
                        })
                    );

                    //Lay danh sach anh cua cac thanh vien co trong phong chat
                    syncMissingAvatars(
                        roomMembers.map((member) => ({ name: member.name, type: 0 }))
                    );
                }
            }
        );

        let lastRealtimeMessageId = 0;
        const unsubSendChat = wsService.listenResponseEvent<SendChatSuccessData>(
            WS_RESPONSE_EVENTS.SEND_CHAT,
            (response) => {
                if (response.status !== WS_RESPONSE_STATUS.SUCCESS) {
                    console.error('Gửi tin nhắn thất bại:', response.mes);
                    dispatch(setChatAreaError(response.mes));
                    return;
                }

                const {data} = response;
                const currentUser = store.getState().auth.userName;
                const conversationName = data.type === 1 ? data.to : data.to === currentUser ? data.name : data.to;
                const lastMessage = formatLastMessage(data, currentUser);
                const selection = {
                    name: conversationName,
                    type: data.type === 1 ? 'ROOM' as const : 'PEOPLE' as const,
                };
                const selectedChat = store.getState().chatArea.selection;
                const isSelected = selectedChat !== null
                    && selectedChat.name === selection.name
                    && selectedChat.type === selection.type;
                const createAt = new Date().toISOString();
                const id = Math.max(Date.now(), lastRealtimeMessageId + 1);
                lastRealtimeMessageId = id;

                dispatch(updateConversationRealtime({
                    name: conversationName,
                    type: data.type,
                    actionTime: createAt,
                    lastMessage,
                    hasUnread: !isSelected,
                }));

                //cap nhat anh khi nguoi dung/room nhan den chua co trong list conversation user hien tai
                syncMissingAvatars([{ name: conversationName, type: data.type }]);

                if (isSelected) {
                    dispatch(receiveRealtimeMessage({
                        selection,
                        message: {
                            id,
                            name: data.name,
                            to: data.to,
                            mes: data.mes, createAt,
                            type: data.type,
                        },
                    }));
                }
            }
        );

        return () => {
            loginUnsubscribe();
            reLoginUnsubscribe();
            unsubscribeCheckUserExist();
            unsubscribeJoinRoom();
            unsubscribeCreateRoom();
            unsubscribeOutRoom();
            listenGetUserLst();
            unsubscribeRegister();
            unsubscribeLogout();
            unsubGetMes();
            unsubGetRoom();
            unsubSendChat();
        };
    }, [dispatch]);
};