import type {
    WsClientToServerRequest,
    WsRequestEvent,
    WsResponse,
    WsResponseEvent
} from "../types/websocket/requestResponse.ts";
import {WS_ACTION, WS_RESPONSE_EVENTS} from "../types/websocket/requestResponse.ts";
import type {CheckUserOnlineOrExistData} from "../types/websocket/payload.ts";
import {markAuthSessionDisconnected} from "../utils/authSessionStorage.ts";

const RECONNECT_WINDOW_MS = 2 * 60 * 60 * 1000;

type EventCallback<T = unknown> = (response: WsResponse<T>) => void;

interface PendingSend {
    send: () => void;
    reject: (error: Error) => void;
}

interface PendingOnlineCheck {
    user: string;
    resolve: (status: boolean) => void;
    reject: (error: Error) => void;
    timeout?: ReturnType<typeof setTimeout>;
}

class WebsocketService {
    private static instance: WebsocketService;
    private ws: WebSocket | null;
    private reconnectTimeout: ReturnType<typeof setTimeout> | null;
    private reconnectStartedAt: number | null;
    private reconnectDelay: number;
    private shouldReconnect: boolean;
    private onOpenCallback?: () => void;
    private pendingSends: PendingSend[];
    private pendingOnlineChecks: PendingOnlineCheck[];
    private onlineCheckInFlight: PendingOnlineCheck | null;
    private connection: number;
    //Mỗi 1 sự kiện trả về server sẽ có các listener (callbacks) đăng kí nghe nó
    private listeners: Map<WsResponseEvent, Set<EventCallback<unknown>>>;
    private readonly URL = 'wss://chat.longapp.io.vn/chat/chat';

    private constructor() {
        this.ws = null;
        this.reconnectTimeout = null;
        this.reconnectStartedAt = null;
        this.reconnectDelay = 1000;
        this.shouldReconnect = false;
        this.pendingSends = [];
        this.pendingOnlineChecks = [];
        this.onlineCheckInFlight = null;
        this.connection = 0;
        this.listeners = new Map();
    }

    public static getInstance() {
        if (!WebsocketService.instance) {
            WebsocketService.instance = new WebsocketService();
        }
        return WebsocketService.instance;
    }

    public connect(onOpen?: () => void) {
        if (onOpen) {
            this.onOpenCallback = onOpen;
        }
        if (this.ws){
            if(this.ws.readyState===WebSocket.OPEN){
                onOpen?.();
                return;
            }
            if(this.ws.readyState===WebSocket.CONNECTING){
                return;
            }
        }
        this.shouldReconnect = true;
        this.reconnectStartedAt = null;
        this.reconnectDelay = 1000;
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        this.openConnection();
    }

    private openConnection() {
        this.ws = new WebSocket(this.URL);
        const connection = this.ws;
        const connectionId = ++this.connection;
        this.ws.onopen = () => {
            if (this.ws !== connection) return;
            console.info("WebSocket connected", {connectionId});
            this.reconnectStartedAt = null;
            this.reconnectDelay = 1000;
            this.onOpenCallback?.();
            this.flushPendingSends();
        };

        //listen
        this.ws.onmessage = (event) => {
            if (this.ws !== connection) return;
            try {
                const response: WsResponse<unknown> = JSON.parse(event.data);
                if (response.event) {
                    console.info("WebSocket response", {
                        connectionId,
                        event: response.event,
                        status: response.status,
                    });
                    if (response.event === WS_RESPONSE_EVENTS.CHECK_USER_ONLINE
                    ) {
                        const pendingCheck = this.onlineCheckInFlight;
                        if (pendingCheck) {
                            this.onlineCheckInFlight = null;
                            if (pendingCheck.timeout) {
                                clearTimeout(pendingCheck.timeout);
                            }
                            if (response.status === 'success') {
                                const data = response.data as CheckUserOnlineOrExistData;
                                pendingCheck.resolve(data.status);
                            } else {
                                pendingCheck.resolve(false);
                            }
                            this.flushPendingOnlineChecks();
                        }
                    }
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
            if (this.ws !== connection) return;
            console.info("WebSocket closed", {connectionId});
            markAuthSessionDisconnected();
            this.ws = null;
            this.scheduleReconnect();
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
            action: WS_ACTION,
            data: {
                event: requestEvent,
                data: payload
            }
        }

        try {
            this.ws.send(JSON.stringify(requestToServer));
            console.info("WebSocket request", {
                connectionId: this.connection,
                event: requestEvent,
            });
            return true;
        } catch (error) {
            console.error('Không thể gửi yêu cầu qua websocket:', error);
            return false;
        }
    }

    public sendWhenConnected<T>(requestEvent: WsRequestEvent, payload?: T): Promise<void> {
        if (this.ws?.readyState === WebSocket.OPEN) {
            return this.send(requestEvent, payload)
                ? Promise.resolve()
                : Promise.reject(new Error('Không thể gửi yêu cầu qua websocket.'));
        }

        return new Promise((resolve, reject) => {
            this.pendingSends.push({
                send: () => {
                    if (this.send(requestEvent, payload)) {
                        resolve();
                    } else {
                        reject(new Error('Không thể gửi yêu cầu qua websocket.'));
                    }
                },
                reject,
            });
            this.connect();
        });
    }

    public checkUserOnline(user: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this.pendingOnlineChecks.push({user, resolve, reject});
            this.flushPendingOnlineChecks();
        });
    }

    private flushPendingOnlineChecks(): void {
        if (this.onlineCheckInFlight || this.pendingOnlineChecks.length === 0) {
            return;
        }

        const pendingCheck = this.pendingOnlineChecks.shift();
        if (!pendingCheck) {
            return;
        }

        this.onlineCheckInFlight = pendingCheck;
        pendingCheck.timeout = setTimeout(() => {
            if (this.onlineCheckInFlight !== pendingCheck) {
                return;
            }
            this.onlineCheckInFlight = null;
            pendingCheck.resolve(false);
            this.flushPendingOnlineChecks();
        }, 5_000);
        void this.sendWhenConnected(
            WS_RESPONSE_EVENTS.CHECK_USER_ONLINE,
            {user: pendingCheck.user}
        ).catch((error) => {
            if (this.onlineCheckInFlight === pendingCheck) {
                this.onlineCheckInFlight = null;
            }
            if (pendingCheck.timeout) {
                clearTimeout(pendingCheck.timeout);
            }
            pendingCheck.reject(error);
            this.flushPendingOnlineChecks();
        });
    }

    private flushPendingSends() {
        const pendingSends = this.pendingSends.splice(0);
        pendingSends.forEach(({send}) => send());
    }

    private failPendingSends(error: Error) {
        const pendingSends = this.pendingSends.splice(0);
        pendingSends.forEach(({reject}) => reject(error));
    }

    private scheduleReconnect() {
        if (!this.shouldReconnect || this.reconnectTimeout) return;
        if (this.reconnectStartedAt === null) {
            this.reconnectStartedAt = Date.now();
        }

        const remaining = RECONNECT_WINDOW_MS - (Date.now() - this.reconnectStartedAt);
        if (remaining <= 0) {
            console.error('Đã hết thời gian tự động kết nối lại websocket.');
            this.reconnectStartedAt = null;
            this.failPendingSends(new Error('Không thể kết nối lại websocket.'));
            return;
        }

        const delay = Math.min(this.reconnectDelay, remaining);
        this.reconnectDelay = Math.min(this.reconnectDelay * 2, 10_000);
        this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null;
            if (!this.shouldReconnect) return;
            if (this.reconnectStartedAt !== null
                && Date.now() - this.reconnectStartedAt >= RECONNECT_WINDOW_MS
            ) {
                console.error('Đã hết thời gian tự động kết nối lại websocket.');
                this.reconnectStartedAt = null;
                this.failPendingSends(new Error('Không thể kết nối lại websocket.'));
                return;
            }
            this.openConnection();
        }, delay);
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
        this.shouldReconnect = false;
        this.reconnectStartedAt = null;
        this.failPendingSends(new Error('Websocket đã bị ngắt kết nối.'));
        const error = new Error('Websocket đã bị ngắt kết nối.');
        if (this.onlineCheckInFlight) {
            if (this.onlineCheckInFlight.timeout) {
                clearTimeout(this.onlineCheckInFlight.timeout);
            }
            this.onlineCheckInFlight.reject(error);
            this.onlineCheckInFlight = null;
        }
        this.pendingOnlineChecks.forEach(({reject, timeout}) => {
            if (timeout) {
                clearTimeout(timeout);
            }
            reject(error);
        });
        this.pendingOnlineChecks = [];
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        if (this.ws) {
            const connection = this.ws;
            this.ws = null;
            connection.close();
        }
    }
}

export const wsService = WebsocketService.getInstance();