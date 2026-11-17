import styles from './styles/NoChatSelect.module.scss';

const NoChatSelect = () => {
    return (
        <div className={styles.container}>
            <div className={styles.content}>
                <div className={styles.iconCircle}>
                    <i className="fa-regular fa-comments"/>
                </div>

                <h2 className={styles.title}>Chào mừng đến với Chat App</h2>

                <p className={styles.subtitle}>
                    Chọn một người bạn hoặc phòng trò chuyện ở danh sách bên trái để bắt đầu gửi tin nhắn ngay bây giờ.
                </p>

                <div className={styles.hintBadge}>
                    <i className="fa-solid fa-arrow-left"/>
                    <span>Chọn cuộc trò chuyện từ thanh bên</span>
                </div>
            </div>
        </div>
    );
}

export default NoChatSelect;