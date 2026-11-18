import styles from "./Header.module.scss";

interface HeaderProps {
    appName?: string;
    username?: string | null;
    isOnline?: boolean;
    isLoggingOut?: boolean;
    logoutLabel?: string;
    onLogout?: () => void;
}

export default function Header({
    appName = "NLU Messaging",
    username,
    isOnline = true,
    isLoggingOut = false,
    logoutLabel = "Đăng xuất",
    onLogout,
}: HeaderProps) {
    return (
        <header className={styles.header}>
            <div className={styles.headerContent}>
                <div className={styles.brandGroup}>
                    <h1 className={styles.brand}>{appName}</h1>
                    <span className={`${styles.status} ${isOnline ? styles.statusOnline : styles.statusOffline}`}>
                        <span className={styles.statusDot} aria-hidden="true" />
                        {isOnline ? "Trực tuyến" : "Ngoại tuyến"}
                    </span>
                </div>

                <div className={styles.accountGroup}>
                    <span className={styles.account}>
                        <span className={styles.accountIcon} aria-hidden="true">
                            <svg viewBox="0 0 24 24" role="img">
                                <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
                            </svg>
                        </span>
                        <span className={styles.username}>{username || "Khách"}</span>
                    </span>
                    <button className={styles.logoutButton} type="button" onClick={onLogout} disabled={isLoggingOut}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M10 5H5v14h5v-2H7V7h3V5Zm6.59 3.59L15.17 10H20v2h-4.83l1.42 1.41L15.17 14.83 11.34 11l3.83-3.83 1.42 1.42Z" />
                        </svg>
                        {isLoggingOut ? "Đang đăng xuất..." : logoutLabel}
                    </button>
                </div>
            </div>
        </header>
    );
}
