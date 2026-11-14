import { useState, type SubmitEvent } from "react";
import '../styles/login.scss';
import Loading from "../components/common/Loading.tsx";
import {useAppDispatch, useAppSelector} from "../app/hooks.tsx";
import {wsService} from "../websocketService.ts";
import {authFailed, AUTH_STATUS, KEY_RELOGIN_CODE, KEY_USER_NAME, loginStarted,} from "../slices/auth/authSlice.ts";
import { WS_REQUEST_EVENTS } from "../types/websocket/requestResponse.ts";

interface LoginProps {
    onNavigate?: (page: 'login' | 'register' | 'forgotPassword') => void;
}

function Login({ onNavigate }: LoginProps){
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const dispatch = useAppDispatch();
    const {status, error} = useAppSelector((state) => state.auth);
    const isLoading = status === AUTH_STATUS.LOADING || status === AUTH_STATUS.RESTORING;

    const handleSubmit = (e: SubmitEvent) => {
        e.preventDefault();
        const normalUsername = username.trim();
        if (!normalUsername) {
            dispatch(authFailed('Vui lòng nhập tên đăng nhập.'));
            return;
        }

        dispatch(loginStarted(normalUsername));
        if (!wsService.send(WS_REQUEST_EVENTS.LOGIN, {user: normalUsername, pass: password})) {
            sessionStorage.removeItem(KEY_USER_NAME);
            sessionStorage.removeItem(KEY_RELOGIN_CODE);
            dispatch(authFailed('Không thể gửi yêu cầu đăng nhập. Vui lòng kiểm tra kết nối.'));
        }
    };
    return(
        <div className="login-wrapper">
            {isLoading && (
                <Loading message={status === AUTH_STATUS.RESTORING ? 'Đang khôi phục phiên đăng nhập...' : 'Đang đăng nhập...'} />)}
            <div className="login-container">
                <h2>ĐĂNG NHẬP</h2>
                <form onSubmit={handleSubmit} aria-busy={isLoading}>
                    <input type={"text"} value={username} onChange={(e) => setUsername(e.target.value)} placeholder={"Tên đăng nhập"} autoComplete={'username'} required disabled={isLoading}/>
                    <input type={"password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={"Mật khẩu"} autoComplete={'current-password'} required disabled={isLoading}/>
                    <p className="forgot-password" onClick={() => onNavigate?.('forgotPassword')}>Quên mật khẩu</p>
                    {error && <p className="login-error" role="alert">{error}</p>}
                    <button type={"submit"} disabled={isLoading}>
                        {status === AUTH_STATUS.RESTORING ? 'Đang khôi phục phiên...' : isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </button>
                </form>
                <p className="register">
                    Chưa có tài khoản?
                    <span onClick={() => onNavigate?.('register')}>Đăng ký</span>
                </p>
            </div>
        </div>
    );
}
export default Login;