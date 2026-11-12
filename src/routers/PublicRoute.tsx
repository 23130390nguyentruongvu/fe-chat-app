import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { PATHS } from './pathRoutes.ts';

//Nằm sau Protected Route dùng để chuyển hướng lại trang khi chưa login đã đi vào
//cũng như nếu đã đăng nhập thì không cho vô lại login hay register
export const PublicRoute: React.FC = () => {
    const location = useLocation();
    const authStatus = useAppSelector((state) => state.auth.status);

    if (authStatus === 'authenticated') {
        const destination = location.state?.from?.pathname || PATHS.CHAT.ROOT;
        return <Navigate to={destination} replace />;
    }

    return <Outlet />;
};