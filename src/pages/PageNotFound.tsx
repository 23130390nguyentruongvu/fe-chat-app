import styles from "./PageNotFound.module.scss";

const PageNotFound = () => {
    return (
        <main className={styles.page}>
            <div className={styles.content}>
                <h1 className={styles.code}>404</h1>
                <h2 className={styles.title}>Không tìm thấy trang</h2>
            </div>
        </main>
    );
};

export default PageNotFound;
