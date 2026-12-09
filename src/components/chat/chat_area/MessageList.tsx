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
    scrollToLatestSignal: number;
}

export const MessageList = (
    {
        currentUser,
        isRoom,
        messages,
        searchResultIds,
        activeSearchResultId,
        searchQuery,
        scrollToLatestSignal,
    }: MessageListProps
) => {
    const dispatch = useAppDispatch();
    const {selection, page, hasMore, isLoading} = useAppSelector(
        (state) => state.chatArea
    );

    const listRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const prevScrollHeightRef = useRef<number>(0);
    const isFetchingMoreRef = useRef<boolean>(false);
    const isAtBottomRef = useRef<boolean>(true);
    const lastMessageKeyRef = useRef<string | null>(null);
    const previousScrollTopRef = useRef(0);

    useLayoutEffect(() => {
        isFetchingMoreRef.current = false;
        prevScrollHeightRef.current = 0;
        isAtBottomRef.current = true;
        lastMessageKeyRef.current = null;
        previousScrollTopRef.current = 0;
        const container = listRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [selection?.name, selection?.type]);

    const handleScroll = () => {
        const container = listRef.current;
        if (!container) return;

        const reachedTop = container.scrollTop === 0 && previousScrollTopRef.current > 0;
        previousScrollTopRef.current = container.scrollTop;
        isAtBottomRef.current =
            container.scrollHeight - container.scrollTop - container.clientHeight <= 48;
        if (!selection || isLoading || !hasMore) return;

        if (reachedTop && messages.length > 0) {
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
            const lastMessage = messages[messages.length - 1];
            const lastMessageKey = lastMessage
                ? `${lastMessage.id}-${lastMessage.createAt}`
                : null;
            const hasNewLastMessage =
                lastMessageKey !== null && lastMessageKey !== lastMessageKeyRef.current;
            lastMessageKeyRef.current = lastMessageKey;

            if (hasNewLastMessage) {
                const frameId = requestAnimationFrame(() => {
                    const currentContainer = listRef.current;
                    if (!currentContainer) return;
                    currentContainer.scrollTop = currentContainer.scrollHeight;
                    isAtBottomRef.current = true;
                });
                return () => cancelAnimationFrame(frameId);
            }
        }
    }, [messages]);

    useLayoutEffect(() => {
        const container = listRef.current;
        if (!container || scrollToLatestSignal === 0) return;

        const frameId = requestAnimationFrame(() => {
            const currentContainer = listRef.current;
            if (!currentContainer) return;
            currentContainer.scrollTop = currentContainer.scrollHeight;
            isAtBottomRef.current = true;
        });
        return () => cancelAnimationFrame(frameId);
    }, [scrollToLatestSignal]);

    useEffect(() => {
        if (!selection || isLoading || page !== 1) return;

        let secondFrameId = 0;
        const firstFrameId = requestAnimationFrame(() => {
            secondFrameId = requestAnimationFrame(() => {
                const container = listRef.current;
                if (!container) return;
                container.scrollTop = container.scrollHeight;
                isAtBottomRef.current = true;
                previousScrollTopRef.current = container.scrollTop;
            });
        });

        return () => {
            cancelAnimationFrame(firstFrameId);
            cancelAnimationFrame(secondFrameId);
        };
    }, [isLoading, page, selection]);

    useEffect(() => {
        const content = contentRef.current;
        const container = listRef.current;
        if (!content || !container) return;

        const observer = new ResizeObserver(() => {
            if (isAtBottomRef.current && !isFetchingMoreRef.current) {
                container.scrollTop = container.scrollHeight;
            }
        });
        observer.observe(content);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (activeSearchResultId === null) return;

        const activeResult = listRef.current?.querySelector<HTMLElement>(
            '[data-active-search-result="true"]'
        );
        activeResult?.scrollIntoView({behavior: "smooth", block: "center"});
    }, [activeSearchResultId, searchQuery, selection?.name, selection?.type]);

    return (
        <div ref={listRef} onScroll={handleScroll} className={styles.messageList}>
            <div ref={contentRef} className={styles.messageListContent}>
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
        </div>
    );
}