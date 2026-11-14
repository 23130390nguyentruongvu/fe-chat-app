import {type TypedUseSelectorHook, useDispatch, useSelector} from "react-redux";
import {store, type AppDispatch, type RootState} from "./store.tsx";
import {useEffect} from "react";
import {wsService} from "../websocketService.ts";
import {
    authFailed,
    authSucceeded,
    KEY_RELOGIN_CODE,
    KEY_USER_NAME,
    registrationFailed,
    registrationSucceeded,
} from "../slices/auth/authSlice.ts";
import type {LoginResponseData, UserOrRoomData} from "../types/websocket/payload.ts";
import {setUserOrRoomList} from "../slices/home/sidebarSlice.ts";
import {
    WS_RESPONSE_EVENTS,
    WS_RESPONSE_STATUS,
} from "../types/websocket/requestResponse.ts";

//Lấy ra dispatch đúng kiểu của app
export const useAppDispatch = () => useDispatch<AppDispatch>();

//Dùng đêr tại nơi sử dụng ta có thể gọi ra các state hợp lệ của app hiện tại, dung kieu app
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useWebsocketServiceSubscriber = () => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        //Auth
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
            WS_RESPONSE_EVENTS.LOGIN,
            (response) => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    handleSuccess(response.data.RE_LOGIN_CODE);
                    return;
                }

                sessionStorage.removeItem(KEY_USER_NAME);
                sessionStorage.removeItem(KEY_RELOGIN_CODE);
                dispatch(authFailed(response.mes));
            },
        );
        const reLoginUnsubscribe = wsService.listenResponseEvent<LoginResponseData>(
            WS_RESPONSE_EVENTS.RE_LOGIN,
            (response) => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    handleSuccess(response.data.RE_LOGIN_CODE);
                    return;
                }

                sessionStorage.removeItem(KEY_USER_NAME);
                sessionStorage.removeItem(KEY_RELOGIN_CODE);
                dispatch(authFailed(response.mes));
            },
        );

        //Chat
        const listenGetUserLst = wsService.listenResponseEvent<UserOrRoomData[]>(
            WS_RESPONSE_EVENTS.GET_USER_LIST,
            response => {
                if (response.status === WS_RESPONSE_STATUS.SUCCESS) {
                    dispatch(setUserOrRoomList(response.data));
                }
            }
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

        return () => {
            loginUnsubscribe();
            reLoginUnsubscribe();
            listenGetUserLst();
            unsubscribeRegister();
            unsubscribeLogout();
        };
    }, [dispatch]);
};