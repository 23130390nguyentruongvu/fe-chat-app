import { useState, type SubmitEvent } from "react";
import '../styles/login.scss';
import Loading from "../components/common/Loading.tsx";

interface LoginProps {
    onNavigate?: (page: 'login' | 'register' | 'forgotPassword') => void;
}

function Login({ onNavigate }: LoginProps){
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const handelSubmit = (e: SubmitEvent) => {
        e.preventDefault();
        setIsLoading(true);
        console.log('Login with:', { username, password });
        setTimeout(() => {
            setIsLoading(false);
            alert("Login success!");
        }, 2000);
    };
    return(
        <div className="login-wrapper">
            {isLoading && <Loading />}
            <div className="login-container">
                <h2>ĐĂNG NHẬP</h2>
                <form onSubmit={handelSubmit}>
                    <input type={"text"} value={username} onChange={(e) => setUsername(e.target.value)} placeholder={"Tên đăng nhập"} required/>
                    <input type={"password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={"Mật khẩu"} required/>
                    <p className="forgot-password" onClick={() => onNavigate?.('forgotPassword')}>Quên mật khẩu</p>
                    <button type={"submit"} disabled={isLoading}>
                        {isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </button>
                </form>
                <p className="register">
                    Chưa có tài khoản?
                    <span onClick={() => onNavigate?.('register')}> Đăng ký</span>
                </p>
            </div>
        </div>
    );
}
export default Login;