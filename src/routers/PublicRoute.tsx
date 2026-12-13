import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { AUTH_STATUS } from '../slices/auth/authSlice.ts';
import Loading from '../components/common/Loading.tsx';
import { PATHS } from './pathRoutes.ts';
import {getAuthSession} from '../utils/authSessionStorage.ts';

//Sử dụng cho các endpoint không cần authen
export const PublicRoute: React.FC = () => {
    const location = useLocation();
    const authStatus = useAppSelector((state) => state.auth.status);
    const hasSavedSession = Boolean(getAuthSession());

    if (authStatus === AUTH_STATUS.AUTHENTICATED) {
        const destination = location.state?.from?.pathname || PATHS.CHAT.ROOT;
        return <Navigate to={destination} replace />;
    }

    if (authStatus === AUTH_STATUS.RESTORING
        || (authStatus === AUTH_STATUS.IDLE && hasSavedSession)
    ) {
        return <Loading message="Đang khôi phục phiên đăng nhập..." />;
    }

    return <Outlet />;
};