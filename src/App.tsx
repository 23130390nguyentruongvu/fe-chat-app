import './App.css'
import {useWebsocketServiceSubscriber} from "./app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "./websocketService.ts";
import Login from "./pages/login.tsx";
import Home from "./pages/Home.tsx";
import {useAppDispatch, useAppSelector} from "./app/hooks.tsx";
import {
  authFailed,
  reLoginStarted,
  KEY_RELOGIN_CODE,
  KEY_USER_NAME,
} from "./slices/auth/authSlice.ts";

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
        if (!wsService.send('RE_LOGIN', {user: userName, code})) {
          sessionStorage.removeItem(KEY_USER_NAME);
          sessionStorage.removeItem(KEY_RELOGIN_CODE);
          dispatch(authFailed('Không thể khôi phục phiên đăng nhập. Vui lòng đăng nhập lại.'));
        }
      }
    });
  }, [dispatch]);

  return (
    authStatus === 'authenticated' ? <Home/> : <Login/>
  )
}

export default App