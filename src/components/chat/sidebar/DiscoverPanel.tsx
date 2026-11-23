import styles from "./styles/Sidebar.module.scss";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {setRoomMode, setTargetName, toggleExpanded} from "../../../slices/home/discoverSlice.ts";
import {useCallback, useMemo} from "react";

export const DiscoverPanel = () => {
    const dispatch = useAppDispatch();
    const {isExpanded, isRoomMode, targetName, pendingAction, error} =
        useAppSelector((state) => state.discoverSidebar);

    const isSubmitting = useMemo(() => pendingAction !== null, [pendingAction]);
    const handleCreateRoom = useCallback(() => {

    }, []);

    return (
        <div className={styles.discoverWrapper}>
            <button
                type="button"
                className={`${styles.discoverToggle} ${isExpanded ? styles.discoverToggleOpen : ""}`}
                onClick={() => dispatch(toggleExpanded())}
                aria-expanded={isExpanded}
            >
        <span className={styles.discoverTitleGroup}>
          <i className="fa-regular fa-compass" />
          <span>Khám phá</span>
        </span>
                <i className={`fa-solid ${isExpanded ? "fa-chevron-up" : "fa-chevron-down"}`} />
            </button>

            {/*Noi dung cua discover khi mo rong*/}
            {isExpanded && (
                <form className={styles.discoverBody}>
                    <input
                        type="text"
                        className={styles.discoverInput}
                        placeholder={isRoomMode ? "Tên phòng..." : "Tên người dùng..."}
                        value={targetName}
                        onChange={(e) => dispatch(setTargetName(e.target.value))}
                        disabled={isSubmitting}/>

                    <div className={styles.discoverActionsRow}>
                        <label className={styles.roomCheckboxLabel}>
                            <input
                                type="checkbox"
                                checked={isRoomMode}
                                onChange={(e) => dispatch(setRoomMode(e.target.checked))}
                                disabled={isSubmitting}
                            />
                            <span>Phòng</span>
                        </label>

                        <div className={styles.discoverButtons}>
                            {isRoomMode && (
                                <button
                                    type="button"
                                    className={styles.createRoomBtn}
                                    onClick={handleCreateRoom}
                                    disabled={!targetName.trim() || isSubmitting}>
                                   + Tạo phòng
                                </button>
                            )}

                            <button
                                type="submit"
                                className={styles.enterBtn}
                                disabled={!targetName.trim() || isSubmitting}>
                                <span>Vào</span>
                                <i className="fa-solid fa-arrow-right" />
                            </button>
                        </div>
                    </div>

                    {error
                        ? (<p className={styles.discoverError}>{error}</p>)
                        : (<p className={styles.discoverHint}>
                            {isRoomMode
                                ? `Bấm "Vào" để tham gia phòng, hoặc "+ Tạo phòng" để lập phòng mới`
                                : `Nhập tên người dùng rồi bấm "Vào" để nhắn tin 1-1`}
                        </p>)}
                </form>
            )}
        </div>
    );
}