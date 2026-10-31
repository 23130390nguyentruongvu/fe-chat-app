import {useState} from "react";
import * as React from "react";
import '../styles/ForgotPassword.scss'
function ForgotPassword(){
    const [email, setEmail] = useState<string>('');
    const handleSubmit = (e:React.SubmitEvent)=>{
        e.preventDefault();
        console.log('Khôi phục mật khẩu cho tài khoản: ', email);
        alert("Kiểm tra email để thực hiện đặt lại mật khẩu!");
    };
    return (
        <div className="forgot-wrapper">
            <div className="forgot-container">
                <h2>QUÊN MẬT KHẨU</h2>
                <p className="forgot-desc">Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.</p>
                <form onSubmit={handleSubmit}>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Nhập email của bạn" required/>
                    <button type="submit">Gửi yêu cầu</button>
                </form>
            </div>
        </div>
    );
}
export default ForgotPassword;