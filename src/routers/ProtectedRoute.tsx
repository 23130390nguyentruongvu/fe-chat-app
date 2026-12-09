import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { AUTH_STATUS, KEY_RELOGIN_CODE, KEY_USER_NAME } from '../slices/auth/authSlice';
import Loading from '../components/common/Loading.tsx';
import { PATHS } from './pathRoutes.ts';

//Làm root cây Routes để chặn truy cập chưa xác thực v,v
export const ProtectedRoute: React.FC = () => {
    const location = useLocation();
    const authStatus = useAppSelector((state) => state.auth.status);

    const hasSavedSession = Boolean(
        sessionStorage.getItem(KEY_USER_NAME) && sessionStorage.getItem(KEY_RELOGIN_CODE)
    );

    if (authStatus === AUTH_STATUS.RESTORING
        || (authStatus !== AUTH_STATUS.AUTHENTICATED && hasSavedSession)
    ) {
        return <Loading message="Đang khôi phục phiên đăng nhập..." />;
    }

    if (authStatus === AUTH_STATUS.LOADING) {
        return <Loading message="Đang đăng nhập..." />;
    }

    if (authStatus !== AUTH_STATUS.AUTHENTICATED) {
        return <Navigate to={PATHS.LOGIN} state={{ from: location }} replace />;
    }

    return <Outlet />;
};