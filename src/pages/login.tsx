import {useState, type SubmitEvent} from "react";
import {useNavigate} from "react-router-dom";
import '../styles/login.scss';
import Loading from "../components/common/Loading.tsx";
import {useAppDispatch, useAppSelector} from "../app/hooks.tsx";
import {wsService} from "../websocketService.ts";
import {authFailed, KEY_RELOGIN_CODE, KEY_USER_NAME, loginStarted,} from "../slices/auth/authSlice.ts";
import {PATHS} from "../routers/pathRoutes.ts";

function Login(){
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const {status, error} = useAppSelector((state) => state.auth);
    const isLoading = status === 'loading' || status === 'restoring';

    const handleSubmit = (e: SubmitEvent) => {
        e.preventDefault();
        const normalUsername = username.trim();
        if (!normalUsername) {
            dispatch(authFailed('Vui lòng nhập tên đăng nhập.'));
            return;
        }

        dispatch(loginStarted(normalUsername));
        if (!wsService.send('LOGIN', {user: normalUsername, pass: password})) {
            sessionStorage.removeItem(KEY_USER_NAME);
            sessionStorage.removeItem(KEY_RELOGIN_CODE);
            dispatch(authFailed('Không thể gửi yêu cầu đăng nhập. Vui lòng kiểm tra kết nối.'));
        }
    };
    return(
        <div className="login-wrapper">
            {isLoading && (
                <Loading message={status === 'restoring' ? 'Đang khôi phục phiên đăng nhập...' : 'Đang đăng nhập...'} />)}
            <div className="login-container">
                <h2>ĐĂNG NHẬP</h2>
                <form onSubmit={handleSubmit} aria-busy={isLoading}>
                    <input type={"text"} value={username} onChange={(e) => setUsername(e.target.value)} placeholder={"Tên đăng nhập"} autoComplete={'username'} required disabled={isLoading}/>
                    <input type={"password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={"Mật khẩu"} autoComplete={'current-password'} required disabled={isLoading}/>
                    <p className="forgot-password">Quên mật khẩu</p>
                    {error && <p className="login-error" role="alert">{error}</p>}
                    <button type={"submit"} disabled={isLoading}>
                        {status === 'restoring' ? 'Đang khôi phục phiên...' : isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </button>
                </form>
                <p className="register">
                    Chưa có tài khoản?
                    <span onClick={() => navigate(PATHS.REGISTER)}>Đăng ký</span>
                </p>
            </div>
        </div>
    );
}
export default Login;