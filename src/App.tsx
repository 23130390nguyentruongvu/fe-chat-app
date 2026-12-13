import './styles/main.scss';
import {useWebsocketServiceSubscriber} from "./app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "./services/websocketService.ts";
import {useAppDispatch, useAppSelector} from "./app/hooks.tsx";
import {
    AUTH_STATUS,
    authFailed,
    reLoginStarted,
} from "./slices/auth/authSlice.ts";
import {AppRouter} from "./routers/AppRouter.tsx";
import { WS_REQUEST_EVENTS } from "./types/websocket/requestResponse.ts";
import {store} from "./app/store.tsx";
import {clearAuthSession, getAuthSession, isAuthSessionExpired, markAuthSessionDisconnected} from "./utils/authSessionStorage.ts";

function App() {
    useWebsocketServiceSubscriber();
    const dispatch = useAppDispatch();
    const authStatus = useAppSelector((state) => state.auth.status);

    useEffect(() => {
        wsService.connect(() => {
            const session = getAuthSession();
            if (!session) return;

            if (isAuthSessionExpired(session)) {
                clearAuthSession();
                if (store.getState().auth.status !== AUTH_STATUS.LOADING) {
                    dispatch(authFailed('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'));
                }
                return;
            }

            if (store.getState().auth.status === AUTH_STATUS.LOADING) return;
            dispatch(reLoginStarted());
            if (!wsService.send(WS_REQUEST_EVENTS.RE_LOGIN, {user: session.user, code: session.code})) {
                clearAuthSession();
                dispatch(authFailed('Không thể khôi phục phiên đăng nhập. Vui lòng đăng nhập lại.'));
            }
        });
    }, [dispatch]);

    useEffect(() => {
        const handlePageHide = () => markAuthSessionDisconnected();
        window.addEventListener("pagehide", handlePageHide);
        return () => window.removeEventListener("pagehide", handlePageHide);
    }, []);

    useEffect(() => {
        if (authStatus !== AUTH_STATUS.LOADING && authStatus !== AUTH_STATUS.RESTORING) {
            return;
        }

        const timeout = setTimeout(() => {
            clearAuthSession();
            wsService.disconnect();
            dispatch(authFailed('Máy chủ không phản hồi. Vui lòng kiểm tra kết nối và thử lại.'));
        }, 15_000);

        return () => clearTimeout(timeout);
    }, [authStatus, dispatch]);

    return <AppRouter/>;
}

export default App