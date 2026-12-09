import type {ChatMessage} from "../../../types/chat/chat.ts";
import {useEffect, useLayoutEffect, useRef} from "react";
import styles from './styles/ChatArea.module.scss';
import {MessageItem} from "./MessageItem.tsx";
import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import {startLoadMore} from "../../../slices/chat_area/chatAreaSlice.ts";
import {wsService} from "../../../services/websocketService.ts";
import {WS_REQUEST_EVENTS} from "../../../types/websocket/requestResponse.ts";
import {formatActionTime} from "../../../utils/FormatDateUtils.ts";

interface MessageListProps {
    messages: ChatMessage[];
    currentUser: string;
    isRoom: boolean;
    searchResultIds: ReadonlySet<number>;
    activeSearchResultId: number | null;
    searchQuery: string;
}

export const MessageList = (
    {
        currentUser,
        isRoom,
        messages,
        searchResultIds,
        activeSearchResultId,
        searchQuery,
    }: MessageListProps
) => {
    const dispatch = useAppDispatch();
    const {selection, page, hasMore, isLoading} = useAppSelector(
        (state) => state.chatArea
    );

    const listRef = useRef<HTMLDivElement>(null);
    const prevScrollHeightRef = useRef<number>(0);
    const isFetchingMoreRef = useRef<boolean>(false);

    useEffect(() => {
        isFetchingMoreRef.current = false;
        prevScrollHeightRef.current = 0;
    }, [selection?.name, selection?.type]);

    const handleScroll = () => {
        const container = listRef.current;
        if (!container || !selection || isLoading || !hasMore) return;

        if (container.scrollTop === 0) {
            prevScrollHeightRef.current = container.scrollHeight;
            isFetchingMoreRef.current = true;

            const nextPage = page + 1;
            dispatch(startLoadMore());

            wsService.send(isRoom ? WS_REQUEST_EVENTS.CHAT_ROOM_GET_MES : WS_REQUEST_EVENTS.CHAT_PEOPLE_GET_MES, {
                name: selection.name,
                page: nextPage,
            });
        }
    };

    useLayoutEffect(() => {
        const container = listRef.current;
        if (!container) return;

        if (isFetchingMoreRef.current) {
            container.scrollTop = container.scrollHeight - prevScrollHeightRef.current;
            isFetchingMoreRef.current = false;
        } else {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages]);

    useEffect(() => {
        if (activeSearchResultId === null) return;

        const activeResult = listRef.current?.querySelector<HTMLElement>(
            '[data-active-search-result="true"]'
        );
        activeResult?.scrollIntoView({behavior: "smooth", block: "center"});
    }, [activeSearchResultId, searchQuery, selection?.name, selection?.type]);

    return (
        <div ref={listRef} onScroll={handleScroll} className={styles.messageList}>
            {isLoading && page > 1 && (
                <div className={styles.loadingMore}>Đang tải thêm tin nhắn cũ...</div>
            )}

            {messages.map((msg) => (
                <MessageItem
                    key={`${msg.id}-${msg.createAt}`}
                    message={{...msg, createAt: formatActionTime(msg.createAt)}}
                    isMine={msg.name === currentUser}
                    isRoom={isRoom}
                    isSearchMatch={searchResultIds.has(msg.id)}
                    isActiveSearchResult={msg.id === activeSearchResultId}
                />
            ))}
        </div>
    );
}