import Header from "../components/chat/header/Header.tsx";
import HomeSidebar from "../components/chat/sidebar/HomeSidebar.tsx";
import {useAppDispatch, useAppSelector} from "../app/hooks.tsx";
import {authLoggedOut, KEY_RELOGIN_CODE, KEY_USER_NAME} from "../slices/auth/authSlice.ts";
import {resetSidebar} from "../slices/home/sidebarSlice.ts";
import {wsService} from "../websocketService.ts";
import {WS_REQUEST_EVENTS} from "../types/websocket/requestResponse.ts";
import type {LogoutPayload} from "../types/websocket/payload.ts";
import styles from "./Home.module.scss";
import {Outlet} from "react-router-dom";

export default function Home() {
    const dispatch = useAppDispatch();
    const username = useAppSelector((state) => state.auth.userName);

    const handleLogout = () => {
        if (username) {
            const payload: LogoutPayload = {user: username};
            wsService.send(WS_REQUEST_EVENTS.LOGOUT, payload);
        }
        sessionStorage.removeItem(KEY_USER_NAME);
        sessionStorage.removeItem(KEY_RELOGIN_CODE);
        dispatch(authLoggedOut());
        dispatch(resetSidebar());
    };

    return (
        <div className={styles.home}>
            <Header username={username} onLogout={handleLogout}/>
            <div className={styles.content}>
                <HomeSidebar/>
                <Outlet />
            </div>
        </div>
    );
}