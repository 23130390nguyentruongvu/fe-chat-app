import {type TypedUseSelectorHook, useDispatch, useSelector} from "react-redux";
import {store, type AppDispatch, type RootState} from "./store.tsx";
import {useEffect} from "react";
import {wsService} from "../websocketService.ts";
import {
    authFailed,
    authSucceeded,
    KEY_RELOGIN_CODE,
    KEY_USER_NAME,
} from "../slices/auth/authSlice.ts";
import type {LoginResponseData} from "../types/websocket/payload.ts";

//Lấy ra dispatch đúng kiểu của app
export const useAppDispatch = () => useDispatch<AppDispatch>();

//Dùng đêr tại nơi sử dụng ta có thể gọi ra các state hợp lệ của app hiện tại, dung kieu app
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useWebsocketServiceSubscriber = () => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        const handleSuccess = (reLoginCode: string) => {
            const userName = store.getState().auth.userName;
            if (!userName) {
                sessionStorage.removeItem(KEY_USER_NAME);
                sessionStorage.removeItem(KEY_RELOGIN_CODE);
                dispatch(authFailed('Không tìm thấy tên người dùng trong phiên đăng nhập.'));
                return;
            }

            sessionStorage.setItem(KEY_USER_NAME, userName);
            sessionStorage.setItem(KEY_RELOGIN_CODE, reLoginCode);
            dispatch(authSucceeded({userName, reLoginCode}));
        };

        const loginUnsubscribe = wsService.listenResponseEvent<LoginResponseData>(
            'LOGIN',
            (response) => {
                if (response.status === 'success') {
                    handleSuccess(response.data.RE_LOGIN_CODE);
                    return;
                }

                sessionStorage.removeItem(KEY_USER_NAME);
                sessionStorage.removeItem(KEY_RELOGIN_CODE);
                dispatch(authFailed(response.mes));
            },
        );
        const reLoginUnsubscribe = wsService.listenResponseEvent<LoginResponseData>(
            'RE_LOGIN',
            (response) => {
                if (response.status === 'success') {
                    handleSuccess(response.data.RE_LOGIN_CODE);
                    return;
                }

                sessionStorage.removeItem(KEY_USER_NAME);
                sessionStorage.removeItem(KEY_RELOGIN_CODE);
                dispatch(authFailed(response.mes));
            },
        );

        return () => {
            loginUnsubscribe();
            reLoginUnsubscribe();
        };
    }, [dispatch]);
};