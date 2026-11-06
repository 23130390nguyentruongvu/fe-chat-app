import { useEffect, useRef, useState } from "react";
import { useAppSelector } from "../../../app/hooks.tsx";
import styles from "./AppHeader.module.css";

type OpenMenu = "notifications" | "profile" | null;
type Theme = "light" | "dark";

interface AppHeaderProps {
    sidebarOpen: boolean;
    theme: Theme;
    onToggleSidebar: () => void;
    onToggleTheme: () => void;
}

export default function AppHeader({
    sidebarOpen,
    theme,
    onToggleSidebar,
    onToggleTheme,
}: AppHeaderProps) {
    const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
    const headerRef = useRef<HTMLElement>(null);
    const userName = useAppSelector((state) => state.auth.userName);
    const displayName = userName || "Tài khoản";
    const initials = displayName === "Tài khoản"
        ? null
        : displayName.trim().slice(0, 1).toUpperCase();

    useEffect(() => {
        if (!openMenu) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (
                event.target instanceof Node
                && !headerRef.current?.contains(event.target)
            ) {
                setOpenMenu(null);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpenMenu(null);
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [openMenu]);

    const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
        setOpenMenu((current) => current === menu ? null : menu);
    };

    return (
        <header className={styles.header} data-theme={theme} ref={headerRef}>
            <div className={styles.headerLeft}>
                <button
                    type="button"
                    className={styles.iconButton}
                    onClick={onToggleSidebar}
                    aria-label={sidebarOpen ? "Ẩn danh sách hội thoại" : "Hiện danh sách hội thoại"}
                    aria-expanded={sidebarOpen}
                    aria-controls="conversation-sidebar"
                    title={sidebarOpen ? "Ẩn danh sách hội thoại" : "Hiện danh sách hội thoại"}
                >
                    <i className="fa-solid fa-bars" aria-hidden="true" />
                </button>
            </div>

            <div className={styles.brand} aria-label="Tên ứng dụng">
                <span className={styles.brandMark} aria-hidden="true">
                    <i className="fa-regular fa-comments" />
                </span>
                <span>Tên ứng dụng</span>
            </div>

            <div className={styles.headerActions}>
                <div className={styles.actionWrapper}>
                    <button
                        type="button"
                        className={`${styles.iconButton} ${openMenu === "notifications" ? styles.isActive : ""}`}
                        onClick={() => toggleMenu("notifications")}
                        aria-label="Thông báo"
                        aria-expanded={openMenu === "notifications"}
                        aria-controls="notifications-menu"
                        title="Thông báo"
                    >
                        <i className="fa-regular fa-bell" aria-hidden="true" />
                    </button>
                    {openMenu === "notifications" && (
                        <section
                            id="notifications-menu"
                            className={`${styles.popover} ${styles.notifications}`}
                            aria-label="Thông báo gần đây"
                        >
                            <div className={styles.popoverHeading}>
                                <h2>Thông báo</h2>
                                <span>Gần đây</span>
                            </div>
                            <div className={styles.emptyNotifications}>
                                <span className={styles.emptyIcon} aria-hidden="true">
                                    <i className="fa-regular fa-bell-slash" />
                                </span>
                                <p>Chưa có thông báo mới</p>
                                <span>Thông báo về tin nhắn và hoạt động sẽ xuất hiện ở đây.</span>
                            </div>
                        </section>
                    )}
                </div>

                <div className={styles.actionWrapper}>
                    <button
                        type="button"
                        className={`${styles.profileButton} ${openMenu === "profile" ? styles.isActive : ""}`}
                        onClick={() => toggleMenu("profile")}
                        aria-label="Mở menu tài khoản"
                        aria-expanded={openMenu === "profile"}
                        aria-controls="profile-menu"
                        title="Tài khoản"
                    >
                        <span className={styles.avatar} aria-hidden="true">
                            {initials ?? <i className="fa-solid fa-user" />}
                        </span>
                        <i className={`fa-solid fa-chevron-down ${styles.chevron}`} aria-hidden="true" />
                    </button>
                    {openMenu === "profile" && (
                        <section
                            id="profile-menu"
                            className={`${styles.popover} ${styles.profileMenu}`}
                            aria-label="Menu tài khoản"
                        >
                            <div className={styles.profileSummary}>
                                <span className={`${styles.avatar} ${styles.largeAvatar}`} aria-hidden="true">
                                    {initials ?? <i className="fa-solid fa-user" />}
                                </span>
                                <span className={styles.profileName}>{displayName}</span>
                                <span className={styles.profileCaption}>Tài khoản cá nhân</span>
                            </div>
                            <div className={styles.menuDivider} />
                            <button type="button" className={styles.menuItem} disabled title="Chức năng sẽ được bổ sung sau">
                                <i className="fa-regular fa-id-card" aria-hidden="true" />
                                <span>Hồ sơ cá nhân</span>
                            </button>
                            <button type="button" className={styles.menuItem} disabled title="Chức năng sẽ được bổ sung sau">
                                <i className="fa-solid fa-gear" aria-hidden="true" />
                                <span>Cài đặt</span>
                            </button>
                            <button
                                type="button"
                                className={styles.menuItem}
                                onClick={onToggleTheme}
                                aria-pressed={theme === "dark"}
                            >
                                <i className={`fa-regular ${theme === "dark" ? "fa-sun" : "fa-moon"}`} aria-hidden="true" />
                                <span>{theme === "dark" ? "Chế độ sáng" : "Chế độ tối"}</span>
                                <span className={`${styles.themeSwitch} ${theme === "dark" ? styles.themeSwitchOn : ""}`} aria-hidden="true">
                                    <span />
                                </span>
                            </button>
                            <div className={styles.menuDivider} />
                            <button type="button" className={`${styles.menuItem} ${styles.logoutItem}`} disabled title="Chức năng sẽ được bổ sung sau">
                                <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true" />
                                <span>Đăng xuất</span>
                            </button>
                        </section>
                    )}
                </div>
            </div>
        </header>
    );
}
