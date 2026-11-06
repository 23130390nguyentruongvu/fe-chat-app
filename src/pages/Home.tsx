import { useState } from "react";
import Header from "../components/chat/header/Header.tsx";
import HomeSidebar from "../components/chat/sidebar/HomeSidebar.tsx";
import MessageInput from "../components/chat/chat_area/MessageInput.tsx";
import styles from "./Home.module.css";

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [theme, setTheme] = useState<"light" | "dark">("light");

    return (
        <div className={`${styles.appShell} ${theme === "dark" ? styles.darkTheme : ""}`}>
            <Header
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
                <section className={styles.chatPanel} aria-label="Khu vực trò chuyện">
                    <div className={styles.chatHeader}>
                        <h1>Cuộc trò chuyện</h1>
                    </div>
                    <div className={styles.conversationPlaceholder}>
                        <span className={styles.placeholderIcon} aria-hidden="true">
                            <i className="fa-regular fa-comments" />
                        </span>
                        <h1>Chọn một cuộc trò chuyện</h1>
                        <p>Chọn một người trong danh sách để bắt đầu trò chuyện.</p>
                    </div>
                    <MessageInput theme={theme} />
                </section>
            </main>
        </div>
    );
}