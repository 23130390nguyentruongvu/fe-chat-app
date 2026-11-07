import type {
    WsClientToServerRequest,
    WsRequestEvent,
    WsResponse,
    WsResponseEvent
} from "./types/websocket/requestResponse.ts";

type EventCallback<T = unknown> = (response: WsResponse<T>) => void;

class WebsocketService {
    private static instance: WebsocketService;
    private ws: WebSocket | null;
    //Mỗi 1 sự kiện trả về server sẽ có các listener (callbacks) đăng kí nghe nó
    private listeners: Map<WsResponseEvent, Set<EventCallback<unknown>>>;
    private isConnected: boolean;
    private readonly URL = 'wss://chat.longapp.io.vn/chat/chat';

    private constructor() {
        this.isConnected = false;
        this.ws = null;
        this.listeners = new Map();
    }

    public static getInstance() {
        if (!WebsocketService.instance) {
            WebsocketService.instance = new WebsocketService();
        }
        return WebsocketService.instance;
    }

    public connect(onOpen?: () => void) {
        if (this.ws
            && (this.ws.readyState === WebSocket.OPEN
                || this.ws.readyState === WebSocket.CONNECTING)
        ) {
            return;
        }

        //mở websocket
        this.ws = new WebSocket(this.URL);
        this.ws.onopen = () => {
            this.isConnected = true;
            if (onOpen) onOpen();
        };

        //listen
        this.ws.onmessage = (event) => {
            try {
                const response: WsResponse<unknown> = JSON.parse(event.data);
                if (response.event) {
                    const callbacks = this.listeners.get(response.event);
                    if (callbacks) {
                        callbacks.forEach((cb) => cb(response));
                    }
                }
            } catch (error) {
                console.error(error);
            }
        }

        this.ws.onclose = () => {
            console.error('Closed websocket');
            this.isConnected = false;
        };

        this.ws.onerror = (error) => {
            console.error('Error websocket:', error);
        };
    }

    //hàm cho component gọi gửi request
    public send<T>(requestEvent: WsRequestEvent, payload?: T): boolean {
        if(!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            console.error('Không thể gửi do websocket không mở hoặc null');
            return false;
        }

        const requestToServer: WsClientToServerRequest<T> = {
            action: "onchat",
            data: {
                event: requestEvent,
                data: payload
            }
        }

        try {
            this.ws.send(JSON.stringify(requestToServer));
            return true;
        } catch (error) {
            console.error('Không thể gửi request qua websocket:', error);
            return false;
        }
    }

    //hàm nghe response server trả về, trả về hàm hủy lắng nghe
    public listenResponseEvent<T>(
        responseEvent: WsResponseEvent,
        callback: EventCallback<T>
    ): ()=> void {
        if(!this.listeners.has(responseEvent)) {
            this.listeners.set(responseEvent, new Set());
        }

        this.listeners.get(responseEvent)!.add(callback as EventCallback<unknown>);

        return () => {
            this.unlistenResponseEvent(responseEvent, callback);
        };
    }

    //hàm hủy lắng nghe để không nhận và kích hoạt re render
    public unlistenResponseEvent<T>(responseEvent: WsResponseEvent, callback: EventCallback<T>) {
        const callbacks = this.listeners.get(responseEvent);
        if (callbacks) {
            callbacks.delete(callback as EventCallback<unknown>);
        }
    }

    public disconnect(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
            this.isConnected = false;
        }
    }
}

export const wsService = WebsocketService.getInstance();