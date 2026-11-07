import "../styles/register.scss";

export default function Register() {
    return (
        <div className="register-wrapper">
            <section className="register-container" aria-labelledby="register-title">
                <div className="register-intro">
                    <h1 id="register-title">Đăng ký</h1>
                    <p>Tạo tài khoản để bắt đầu trò chuyện với mọi người.</p>
                </div>

                <form onSubmit={(event) => event.preventDefault()}>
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
                        />
                        <span className="field-hint">
                            Dùng chữ cái không dấu, chữ số hoặc dấu gạch dưới (_).
                        </span>
                    </div>
                    <div className="register-field">
                        <label htmlFor="register-email">Email</label>
                        <input
                            id="register-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="Nhập email"
                            required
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
                        />
                    </div>

                    <button type="submit">Đăng ký tài khoản</button>
                </form>

                <p className="login-text">
                    Đã có tài khoản? <a href="/login">Đăng nhập</a>
                </p>
            </section>
        </div>
    );
}