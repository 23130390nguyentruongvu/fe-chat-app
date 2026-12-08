import styles from "./styles/VideoCallModal.module.scss";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {useEffect, useRef} from "react";
import {ZegoUIKitPrebuilt} from "@zegocloud/zego-uikit-prebuilt";
import {createZegoCallInstance} from "../../../utils/zegoHelper.ts";
import {endCall, toggleMinimize} from "../../../slices/video-call/videoCallSlice.ts";

const stopAllMediaTracks = (container: HTMLElement | null) => {
    if (!container) return;
    const videoElements = container.querySelectorAll("video");
    videoElements.forEach((videoEl) => {
        const stream = videoEl.srcObject as MediaStream | null;
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            videoEl.srcObject = null;
        }
    });
};

export const VideoCallModal = () => {
    const dispatch = useAppDispatch();
    const { isOpen, roomID, callType, targetName, isMinimized } = useAppSelector(
        (state) => state.videoCall
    );
    const currentUser = useAppSelector((state) => state.auth.userName) || "Guest";

    const containerRef = useRef<HTMLDivElement | null>(null);
    const zegoInstanceRef = useRef<ReturnType<typeof ZegoUIKitPrebuilt.create> | null>(null);

    useEffect(() => {
        if (!isOpen || !roomID || !containerRef.current) return;

        let isMounted = true;
        const containerEl = containerRef.current;
        try {
            const zp = createZegoCallInstance(roomID, currentUser);
            zegoInstanceRef.current = zp;
            zp.joinRoom({
                container: containerRef.current,
                scenario: {
                    mode:
                        callType === "ROOM"
                            ? ZegoUIKitPrebuilt.GroupCall
                            : ZegoUIKitPrebuilt.OneONoneCall,
                },
                showPreJoinView: false,
                showScreenSharingButton: true,
                showUserList: callType === "ROOM",
                onLeaveRoom: () => {
                    if (isMounted) {
                        dispatch(endCall());
                    }
                },
            });
        } catch (error) {
            console.error("loi tao ZEGOCLOUD:", error);
            dispatch(endCall());
        }

        return () => {
            isMounted = false;
            stopAllMediaTracks(containerEl);
            if (zegoInstanceRef.current) {
                zegoInstanceRef.current.destroy();
                zegoInstanceRef.current = null;
            }
        };
    }, [isOpen, roomID, callType, currentUser, dispatch]);

    if (!isOpen || !roomID) return null;

    const handleForceClose = () => {
        if (zegoInstanceRef.current) {
            zegoInstanceRef.current.destroy();
            zegoInstanceRef.current = null;
        }
        dispatch(endCall());
    };

    return (
        <div className={`${styles.overlay} ${isMinimized ? styles.minimized : ""}`}>
            <div className={styles.topBar}>
                <div className={styles.title}>
                    <span>
                        {callType === "ROOM" ? `Nhóm: ${targetName}` : `Gọi cho ${targetName}`}
                    </span>
                </div>
                <div className={styles.controls}>
                    <button
                        type="button"
                        className={styles.iconBtn}
                        title={isMinimized ? "Phóng to" : "Thu nhỏ"}
                        onClick={() => dispatch(toggleMinimize())}>

                        <i className={isMinimized ? "fa-solid fa-expand" : "fa-solid fa-compress"} />
                    </button>
                    <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.hangupBtn}`}
                        title="Kết thúc cuộc gọi"
                        onClick={handleForceClose}>
                        <i className="fa-solid fa-phone-slash" />
                    </button>
                </div>
            </div>

            <div ref={containerRef} className={styles.zegoContainer} />
        </div>
    );
}