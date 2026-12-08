import styles from './styles/ChatArea.module.scss';
import type {ChatMessage} from "../../../types/chat/chat.ts";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {parseCallInvite} from "../../../utils/zegoHelper.ts";
 import {joinCall} from "../../../slices/video-call/videoCallSlice.ts";
import {decryptMediaPayload} from "../../../utils/mediaCryptoHelper.ts";

interface MessageItemProps {
    message: ChatMessage;
    isMine: boolean;
    isRoom: boolean;
}

export const MessageItem = (
    {message, isMine, isRoom}: MessageItemProps
) => {
    const dispatch = useAppDispatch();
    const {isOpen, roomID: activeRoomID} = useAppSelector((state) => state.videoCall);

    //Video call
    const callInvite = parseCallInvite(message.mes);
    //check user co dang o trong video call room nao khong
    const isCurrentlyInThisCall = isOpen && activeRoomID === callInvite?.roomID;

    const handleJoinCall = () => {
        if (!callInvite) return;

        dispatch(
            joinCall({
                roomID: callInvite.roomID,
                callType: callInvite.callType,
                targetName: isRoom ? message.to : message.name,
                callerName: callInvite.caller,
                isCaller: false,
            })
        );
    }

    //giai ma media
    const mediaData = message.mes ? decryptMediaPayload(message.mes) : null;

    return (
        <div className={`${styles.messageRow} ${
            isMine ? styles.myMessageRow : styles.otherMessageRow
        }`}>
            <div
                className={`${styles.messageBubble} ${
                    isMine ? styles.myBubble : styles.otherBubble
                }`}>
                {isRoom && !isMine && (
                    <span className={styles.senderName}>{message.name}</span>
                )}

                {callInvite ? (
                    <div className={styles.callInviteCard}>
                        <div className={styles.callInviteHeader}>
                        <span>
                                {callInvite.callType === "ROOM"
                                    ? "Cuộc gọi video nhóm"
                                    : "Cuộc gọi video"}
                        </span>
                        </div>
                        <button
                            type="button"
                            className={styles.joinCallBtn}
                            disabled={isCurrentlyInThisCall}
                            onClick={handleJoinCall}>
                            {isCurrentlyInThisCall ? "Đang trong cuộc gọi" : "Tham gia ngay"}
                        </button>
                    </div>
                ) : (
                    <p className={styles.messageText}>{message.mes}</p>
                )}

                <span className={styles.messageTime}>{message.createAt}</span>
            </div>
        </div>
    );
}