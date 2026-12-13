import type {ChatMessage} from "../../../types/chat/chat.ts";
import {useCallback, useEffect, useLayoutEffect, useRef} from "react";
import styles from './styles/ChatArea.module.scss';
import {MessageItem} from "./MessageItem.tsx";
import {useAppSelector} from "../../../app/hooks.tsx";
import {formatActionTime} from "../../../utils/FormatDateUtils.ts";

interface MessageListProps {
    messages: ChatMessage[];
    currentUser: string;
    isRoom: boolean;
    searchResultIds: ReadonlySet<number>;
    activeSearchResultId: number | null;
    searchQuery: string;
    onLoadMore: () => void;
}

export const MessageList = (
    {
        currentUser,
        isRoom,
        messages,
        searchResultIds,
        activeSearchResultId,
        searchQuery,
        onLoadMore
    }: MessageListProps
) => {
    const {selection, page, hasMore, isLoading} = useAppSelector(
        (state) => state.chatArea
    );

    const listRef = useRef<HTMLDivElement>(null);
    const prevScrollHeightRef = useRef<number>(0);
    const isFetchingMoreRef = useRef<boolean>(false);
    const shouldStickToBottomRef = useRef(true);

    const scrollToBottom = useCallback(() => {
        const container = listRef.current;
        if (!container) return;
        container.scrollTop = container.scrollHeight;
    }, []);

    useEffect(() => {
        isFetchingMoreRef.current = false;
        prevScrollHeightRef.current = 0;
        shouldStickToBottomRef.current = true;
    }, [selection?.name, selection?.type]);

    const handleScroll = () => {
        const container = listRef.current;
        if (!container) return;

        shouldStickToBottomRef.current =
            container.scrollHeight - container.scrollTop - container.clientHeight <= 48;
        if (!selection || isLoading || !hasMore) return;

        if (container.scrollTop === 0) {
            prevScrollHeightRef.current = container.scrollHeight;
            isFetchingMoreRef.current = true;

            if (container.scrollTop === 0) {
                prevScrollHeightRef.current = container.scrollHeight;
                isFetchingMoreRef.current = true;
                onLoadMore();
            }
        }
    };

    useLayoutEffect(() => {
        const container = listRef.current;
        if (!container) return;

        if (isFetchingMoreRef.current) {
            container.scrollTop = container.scrollHeight - prevScrollHeightRef.current;
            isFetchingMoreRef.current = false;
            return;
        }
        if (!selection?.name || isLoading || messages.length === 0) return;

        shouldStickToBottomRef.current = true;
        let secondFrameId = 0;
        const firstFrameId = requestAnimationFrame(() => {
            secondFrameId = requestAnimationFrame(scrollToBottom);
        });
        return () => {
            cancelAnimationFrame(firstFrameId);
            cancelAnimationFrame(secondFrameId);
        };
    }, [messages, isLoading, selection?.name, selection?.type, scrollToBottom]);

    const handleMediaLoaded = () => {
        if (shouldStickToBottomRef.current) {
            scrollToBottom();
        }
    };

    useEffect(() => {
        if (activeSearchResultId === null) return;

        const activeResult = listRef.current?.querySelector<HTMLElement>(
            '[data-active-search-result="true"]'
        );
        activeResult?.scrollIntoView({behavior: "smooth", block: "center"});
    }, [activeSearchResultId, searchQuery, selection?.name, selection?.type]);

    return (
        <div
            ref={listRef}
            onScroll={handleScroll}
            onLoadCapture={handleMediaLoaded}
            onLoadedMetadataCapture={handleMediaLoaded}
            className={styles.messageList}>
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