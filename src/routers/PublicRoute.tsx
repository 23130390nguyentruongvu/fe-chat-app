import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { PATHS } from './pathRoutes.ts';

//Sử dụng cho các endpoint không cần authen
export const PublicRoute: React.FC = () => {
    const location = useLocation();
    const authStatus = useAppSelector((state) => state.auth.status);

    console.log(authStatus);
    if (authStatus === 'authenticated') {
        const destination = location.state?.from?.pathname || PATHS.CHAT.ROOT;
        return <Navigate to={destination} replace />;
    }

    return <Outlet />;
};