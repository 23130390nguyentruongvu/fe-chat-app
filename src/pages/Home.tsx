import { useState } from "react";
import AppHeader from "../components/chat/header/AppHeader.tsx";
import HomeSidebar from "../components/chat/sidebar/HomeSidebar.tsx";
import styles from "./Home.module.css";

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [theme, setTheme] = useState<"light" | "dark">("light");

    return (
        <div className={`${styles.appShell} ${theme === "dark" ? styles.darkTheme : ""}`}>
            <AppHeader
                sidebarOpen={sidebarOpen}
                theme={theme}
                onToggleSidebar={() => setSidebarOpen((open) => !open)}
                onToggleTheme={() => setTheme((current) => current === "light" ? "dark" : "light")}
            />
            <main className={`${styles.workspace} ${sidebarOpen ? styles.mobileSidebarOpen : ""}`}>
                <div
                    id="conversation-sidebar"
                    className={styles.sidebarPanel}
                    hidden={!sidebarOpen}
                >
                    <HomeSidebar />
                </div>
                <section className={styles.conversationPlaceholder} aria-label="Khu vực trò chuyện">
                    <span className={styles.placeholderIcon} aria-hidden="true">
                        <i className="fa-regular fa-comments" />
                    </span>
                    <h1>Chọn một cuộc trò chuyện</h1>
                    <p>Chọn một người trong danh sách để bắt đầu trò chuyện.</p>
                </section>
            </main>
        </div>
    );
}