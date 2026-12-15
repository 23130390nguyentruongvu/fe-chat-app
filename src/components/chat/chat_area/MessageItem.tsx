import styles from './styles/ChatArea.module.scss';
import type {ChatMessage} from "../../../types/chat/chat.ts";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {parseCallInvite} from "../../../utils/zegoHelper.ts";
 import {joinCall} from "../../../slices/video-call/videoCallSlice.ts";
import {decryptMediaPayload} from "../../../utils/mediaCryptoHelper.ts";
import {MediaMessageContent} from "../../common/MediaMessageContent.tsx";
import {parseStickerMessage} from "../../../utils/stickerHelper.ts";
import {useState} from "react";
import {getAvatarKey} from "../../../slices/home/sidebarSlice.ts";
import userImg from "../../../assets/people.png";

interface MessageItemProps {
    message: ChatMessage;
    isMine: boolean;
    isRoom: boolean;
    isSearchMatch?: boolean;
    isActiveSearchResult?: boolean;
}

export const MessageItem = (
    {message, isMine, isRoom, isSearchMatch = false, isActiveSearchResult = false}: MessageItemProps
) => {
    const dispatch = useAppDispatch();
    const {isOpen, roomID: activeRoomID} = useAppSelector((state) => state.videoCall);

    //giai ma media
    const mediaData = message.mes ? decryptMediaPayload(message.mes) : null;

    //Video call
    const callInvite = parseCallInvite(message.mes);
    const sticker = parseStickerMessage(message.mes);
    //check user co dang o trong video call room nao khong
    const isCurrentlyInThisCall = isOpen && activeRoomID === callInvite?.roomID;
    // avatar group
    const senderAvatarFromStore = useAppSelector((state) =>
        !isMine
            ? state.sidebarHome.avatarsByUsername[getAvatarKey(message.name, 0)]
            : undefined
    );
    const candidateSenderAvatar = senderAvatarFromStore || userImg;
    const [failedSenderAvatar, setFailedSenderAvatar] = useState<string | null>(null);
    const senderAvatarSrc = failedSenderAvatar === candidateSenderAvatar ? userImg : candidateSenderAvatar;
    const handleJoinCall = () => {
        if (!callInvite) return;

        if(isOpen) {
            alert("Vui lòng thoát phòng hiện tại trước khi gọi phòng mới!");
            return;
        }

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

    return (
        <div
            className={`${styles.messageRow} ${
                isMine ? styles.myMessageRow : styles.otherMessageRow
            }`}
            data-active-search-result={isActiveSearchResult ? "true" : undefined}>
            {!isMine && (
                <img
                    src={senderAvatarSrc}
                    alt={message.name}
                    className={styles.messageAvatar}
                    onError={() => {
                        if (candidateSenderAvatar !== userImg) {
                            setFailedSenderAvatar(candidateSenderAvatar);
                        }
                    }}
                />
            )}
            <div
                className={[
                    styles.messageBubble,
                    isMine ? styles.myBubble : styles.otherBubble,
                    isSearchMatch ? styles.searchMatchBubble : "",
                    isActiveSearchResult ? styles.activeSearchMatchBubble : "",
                ].filter(Boolean).join(" ")}>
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
                ) : sticker ? (
                    <img className={styles.stickerImage} src={sticker.url} alt={sticker.name} loading="lazy"/>
                ) : mediaData ? (
                        <MediaMessageContent mediaData={mediaData} />
                    ): (
                    <p className={styles.messageText}>{message.mes}</p>
                )}

                <span className={styles.messageTime}>{message.createAt}</span>
            </div>
        </div>
    );
}