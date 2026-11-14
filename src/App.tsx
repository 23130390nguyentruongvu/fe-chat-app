import './styles/main.scss';
import './App.css'
import Home from "./pages/Home.tsx";
import Register from "./pages/register.tsx";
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
                if (!wsService.send('RE_LOGIN', {user: userName, code})) {
                    sessionStorage.removeItem(KEY_USER_NAME);
                    sessionStorage.removeItem(KEY_RELOGIN_CODE);
                    dispatch(authFailed('Không thể khôi phục phiên đăng nhập. Vui lòng đăng nhập lại.'));
                }
            }
        });
    }, [dispatch]);

    return <AppRouter/>;
  useWebsocketServiceSubscriber();
  useEffect(() => {
    wsService.connect(() => {
      console.log("Connected");
    });
  }, []);

  if (window.location.pathname === "/register") return <Register />;

  return (
    <Home/>
  )
}

export default App