import Header from "../components/chat/header/Header.tsx";
import HomeSidebar from "../components/chat/sidebar/HomeSidebar.tsx";
import {useAppSelector} from "../app/hooks.tsx";
import styles from "./Home.module.scss";

export default function Home() {
    const username = useAppSelector((state) => state.auth.userName);

    return (
        <div className={styles.home}>
            <Header username={username}/>
            <div className={styles.content}>
                <HomeSidebar/>
            </div>
        </div>
    );
}