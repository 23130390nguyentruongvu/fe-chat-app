import {useEffect, useRef} from "react";
import type {FormEvent} from "react";
import {useNavigate} from "react-router-dom";
import {useAppDispatch, useAppSelector} from "../app/hooks.tsx";
import {
    clearRegistrationMessage,
    registrationFailed,
    registrationStarted,
} from "../slices/auth/authSlice.ts";
import {wsService} from "../services/websocketService.ts";
import type {RegisterPayload} from "../types/websocket/payload.ts";
import {PATHS} from "../routers/pathRoutes.ts";
import {WS_REQUEST_EVENTS} from "../types/websocket/requestResponse.ts";
import {validateRegistrationPassword} from "../utils/PasswordUtils.ts";
import "../styles/register.scss";

export default function Register() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const registrationStatus = useAppSelector((state) => state.auth.registrationStatus);
    const registrationMessage = useAppSelector((state) => state.auth.registrationMessage);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (registrationStatus === 'succeeded') {
            formRef.current?.reset();
        }
    }, [registrationStatus]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (registrationStatus === 'pending') {
            return;
        }

        const formData = new FormData(event.currentTarget);
        const user = String(formData.get('username') ?? '').trim();
        const pass = String(formData.get('password') ?? '');
        const confirmPassword = String(formData.get('confirmPassword') ?? '');

        const passwordError = validateRegistrationPassword(pass, confirmPassword);
        if (passwordError) {
            dispatch(registrationFailed(passwordError));
            return;
        }

        const payload: RegisterPayload = {user, pass};
        dispatch(registrationStarted());

        if (!wsService.send(WS_REQUEST_EVENTS.REGISTER, payload)) {
            dispatch(registrationFailed('Không thể kết nối máy chủ. Vui lòng thử lại.'));
        }
    };

    return (
        <div className="register-wrapper">
            <section className="register-container" aria-labelledby="register-title">
                <div className="register-intro">
                    <h1 id="register-title">Đăng ký</h1>
                    <p>Tạo tài khoản để bắt đầu trò chuyện với mọi người.</p>
                </div>

                <form ref={formRef} onSubmit={handleSubmit}>
                    <div className="register-field">
                        <label htmlFor="register-username">Tên người dùng</label>
                        <input
                            id="register-username"
                            name="username"
                            type="text"
                            autoComplete="username"
                            placeholder="Nhập username (a-z, 0-9, _)"
                            pattern="[A-Za-z0-9_]+"
                            title="Chỉ dùng chữ cái không dấu, chữ số và dấu gạch dưới."
                            required
                            disabled={registrationStatus === 'pending'}
                            onChange={() => dispatch(clearRegistrationMessage())}
                        />
                    </div>
                    <div className="register-field">
                        <label htmlFor="register-password">Mật khẩu</label>
                        <input
                            id="register-password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Nhập mật khẩu"
                            required
                            disabled={registrationStatus === 'pending'}
                            onChange={() => dispatch(clearRegistrationMessage())}
                        />
                    </div>
                    <div className="register-field">
                        <label htmlFor="register-confirm-password">Xác nhận mật khẩu</label>
                        <input
                            id="register-confirm-password"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Nhập lại mật khẩu"
                            required
                            disabled={registrationStatus === 'pending'}
                            onChange={() => dispatch(clearRegistrationMessage())}
                        />
                    </div>

                    <button type="submit" disabled={registrationStatus === 'pending'}>
                        {registrationStatus === 'pending' ? 'Đang đăng ký...' : 'Đăng ký tài khoản'}
                    </button>
                </form>

                {registrationMessage && (
                    <p
                        className={`register-message register-message--${registrationStatus}`}
                        role={registrationStatus === 'failed' ? 'alert' : 'status'}
                    >
                        {registrationMessage}
                    </p>
                )}

                <p className="login-text">
                    Đã có tài khoản?{" "}
                    <button type="button" onClick={() => navigate(PATHS.LOGIN)}>
                        Đăng nhập
                    </button>
                </p>
            </section>
        </div>
    );
}