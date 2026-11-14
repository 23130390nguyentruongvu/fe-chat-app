import './styles/main.scss';
import {useWebsocketServiceSubscriber} from "./app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "./websocketService.ts";
import {useAppDispatch} from "./app/hooks.tsx";
import {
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

    return <AppRouter/>;
}

export default App