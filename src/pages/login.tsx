import { useState } from "react";
import {Link, useNavigate} from "react-router-dom";
import * as React from "react";
import '../styles/login.scss';
function Login(){
    const [email,setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const navigate = useNavigate();

    const handelSubmit = (e: React.SubmitEvent) =>{
        e.preventDefault();
        console.log('Login with:', {email,password});
        alert("Login success!");
        navigate('#');
    };
    return(
        <div className="login-wrapper">
            <div className="login-container">
                <h2>ĐĂNG NHẬP</h2>
                <form onSubmit={handelSubmit}>
                    <input type={"email"} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={"Nhập email"} required/>
                    <input type={"password"} value={password} onChange={(e)=> setPassword(e.target.value)} placeholder={"Nhập mật khẩu"} required/>
                     <p className="forgot-password"><Link to={"/forgot-password"}>Quên mật khẩu</Link></p>
                    <button type={"submit"}>Đăng nhập</button>
                </form>
                <p className="register">Chưa có tài khoản? <Link to={"/register"}>Đăng ký</Link></p>
            </div>
        </div>
    );
}
export default Login;