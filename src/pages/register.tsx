import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import '../styles/register.scss';
import * as React from "react";

function Register() {
    const [username, setUsername] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const navigate = useNavigate();

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert("Mật khẩu xác nhận không trùng khớp!");
            return;
        }

        console.log('Register with:', { username, email, password });
        alert("Đăng ký tài khoản thành công!");
        navigate('/login');
    };

    return (
        <div className="register-wrapper">
            <div className="register-container">
                <h2>ĐĂNG KÝ</h2>
                <form onSubmit={handleSubmit}>
                    <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Tên hiển thị" required/>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Nhập email" required/>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nhập mật khẩu" required/>
                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Xác nhận mật khẩu" required/>
                    <button type="submit">Đăng ký</button>
                </form>
                <p className="login-text">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
            </div>
        </div>
    );
}

export default Register;