import './styles/main.scss';
import {useWebsocketServiceSubscriber} from "./app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "./services/websocketService.ts";
import {useAppDispatch, useAppSelector} from "./app/hooks.tsx";
import {
    AUTH_STATUS,
    authFailed,
    reLoginStarted,
    KEY_RELOGIN_CODE,
    KEY_USER_NAME,
} from "./slices/auth/authSlice.ts";
import {AppRouter} from "./routers/AppRouter.tsx";
import { WS_REQUEST_EVENTS } from "./types/websocket/requestResponse.ts";

function App() {
    useWebsocketServiceSubscriber();
    const dispatch = useAppDispatch();
    const authStatus = useAppSelector((state) => state.auth.status);

    useEffect(() => {
        wsService.connect(() => {
            console.log("Connected");
            const userName = sessionStorage.getItem(KEY_USER_NAME);
            const code = sessionStorage.getItem(KEY_RELOGIN_CODE);

            if (userName && code) {
                dispatch(reLoginStarted());
                if (!wsService.send(WS_REQUEST_EVENTS.RE_LOGIN, {user: userName, code})) {
                    sessionStorage.removeItem(KEY_USER_NAME);
                    sessionStorage.removeItem(KEY_RELOGIN_CODE);
                    dispatch(authFailed('Không thể khôi phục phiên đăng nhập. Vui lòng đăng nhập lại.'));
                }
            }
        });
    }, [dispatch]);

    useEffect(() => {
        if (authStatus !== AUTH_STATUS.LOADING && authStatus !== AUTH_STATUS.RESTORING) {
            return;
        }

        const timeout = setTimeout(() => {
            sessionStorage.removeItem(KEY_USER_NAME);
            sessionStorage.removeItem(KEY_RELOGIN_CODE);
            wsService.disconnect();
            wsService.connect();
            dispatch(authFailed('Máy chủ không phản hồi. Vui lòng kiểm tra kết nối và thử lại.'));
        }, 15_000);

        return () => clearTimeout(timeout);
    }, [authStatus, dispatch]);

    return <AppRouter/>;
}

export default App