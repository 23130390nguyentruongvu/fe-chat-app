import styles from "./styles/UploadProgressPopup.module.scss";

export interface UploadingTask {
    id: string;
    fileName: string;
    progress: number;
    targetKey: string; //"ROOM:ten_phong"/"PEOPLE:ten_user"
}

interface UploadProgressPopupProps {
    tasks: UploadingTask[];
}

export const UploadProgressPopup = ({ tasks }: UploadProgressPopupProps) => {
    if (tasks.length === 0) return null;

    return (
        <div className={styles.popupContainer}>
            {tasks.map((task) => (
                <div key={task.id} className={styles.taskCard}>
                    <div className={styles.taskHeader}>
                        <div className={styles.fileInfo}>
                            <span>{task.fileName}</span>
                        </div>
                        <span className={styles.statusText}>
                            {task.progress < 100
                                ? `Đang tải lên... ${task.progress}%`
                                : "Đang mã hóa & gửi..."}
                        </span>
                    </div>

                    <div className={styles.progressBarTrack}>
                        <div
                            className={styles.progressBarFill}
                            style={{ width: `${task.progress}%` }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};
