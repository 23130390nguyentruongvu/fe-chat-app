import Header from "../components/chat/header/Header.tsx";
import HomeSidebar from "../components/chat/sidebar/HomeSidebar.tsx";
import {useAppDispatch, useAppSelector} from "../app/hooks.tsx";
import {authLoggedOut, KEY_RELOGIN_CODE, KEY_USER_NAME, setCurrentUserAvatar} from "../slices/auth/authSlice.ts";
import {getAvatarKey, mergeAvatars, resetSidebar} from "../slices/home/sidebarSlice.ts";
import {clearRoomLeaveError} from "../slices/chat_area/chatAreaSlice.ts";
import {wsService} from "../services/websocketService.ts";
import {
    WS_REQUEST_EVENTS,
    WS_RESPONSE_EVENTS,
    WS_RESPONSE_STATUS,
    type WsResponse,
} from "../types/websocket/requestResponse.ts";
import styles from "./Home.module.scss";
import {Outlet} from "react-router-dom";
import {useState} from "react";
import {VideoCallModal} from "../components/chat/video-call/VideoCallModal.tsx";

export default function Home() {
    const dispatch = useAppDispatch();
    const {username, avatarUrl} = useAppSelector((state) => {
        const authState = state.auth;

        return {
            username: authState.userName,
            avatarUrl: authState.avatarUrl,
        }
    });
    const roomLeaveError = useAppSelector((state) => state.chatArea.roomLeaveError);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);

        const response = await new Promise<WsResponse<unknown> | null>((resolve) => {
            let unsubscribe = () => {};
            const timeout = setTimeout(() => {
                unsubscribe();
                resolve(null);
            }, 3_000);
            unsubscribe = wsService.listenResponseEvent<unknown>(
                WS_RESPONSE_EVENTS.LOGOUT,
                (logoutResponse) => {
                    clearTimeout(timeout);
                    unsubscribe();
                    resolve(logoutResponse);
                },
            );

            if (!wsService.send(WS_REQUEST_EVENTS.LOGOUT)) {
                clearTimeout(timeout);
                unsubscribe();
                resolve(null);
            }
        });

        if (response?.status === WS_RESPONSE_STATUS.ERROR) {
            console.error('Đăng xuất thất bại:', response.mes);
        } else if (!response) {
            console.error('Không nhận được xác nhận đăng xuất từ máy chủ.');
        }

        sessionStorage.removeItem(KEY_USER_NAME);
        sessionStorage.removeItem(KEY_RELOGIN_CODE);
        dispatch(authLoggedOut());
        dispatch(resetSidebar());
        dispatch(clearRoomLeaveError());
    };

    return (
        <div className={styles.home}>
            <Header
                username={username}
                onLogout={handleLogout}
                isLoggingOut={isLoggingOut}
                avatarUrl={avatarUrl}
                onAvatarUpdated={(newUrl) => {
                    dispatch(setCurrentUserAvatar(newUrl));
                    if (username) {
                        dispatch(mergeAvatars({[getAvatarKey(username, 0)]: newUrl}));
                    }
                }}
            />
            {roomLeaveError && (
                <div className={styles.roomLeaveError} role="alert">
                    <span>{roomLeaveError}</span>
                    <button
                        type="button"
                        aria-label="Đóng thông báo lỗi"
                        onClick={() => dispatch(clearRoomLeaveError())}>
                        ×
                    </button>
                </div>
            )}
            <div className={styles.content}>
                <HomeSidebar/>
                <Outlet />
            </div>
            <VideoCallModal />
        </div>
    );
}