export const WS_ACTION = 'onchat' as const;

export const WS_REQUEST_EVENTS = {
    REGISTER: 'REGISTER',
    LOGIN: 'LOGIN',
    RE_LOGIN: 'RE_LOGIN',
    LOGOUT: 'LOGOUT',
    GET_USER_LIST: 'GET_USER_LIST',
    CREATE_ROOM: 'CREATE_ROOM',
    JOIN_ROOM: 'JOIN_ROOM',
    OUT_ROOM: 'OUT_ROOM',
    CHAT_ROOM_GET_MES: 'GET_ROOM_CHAT_MES',
    CHAT_PEOPLE_GET_MES: 'GET_PEOPLE_CHAT_MES',
    SEND_CHAT: 'SEND_CHAT',
    CHAT_CHECK_USER_ONLINE: 'CHECK_USER_ONLINE',
    CHAT_CHECK_USER_EXIST: 'CHAT_CHECK_USER_EXIST',
} as const;

export const WS_RESPONSE_EVENTS = {
    ...WS_REQUEST_EVENTS,
    CHECK_USER_ONLINE: 'CHECK_USER_ONLINE',
    CHECK_USER_EXIST: 'CHECK_USER_EXIST',
    GET_ROOM_CHAT_MES: 'GET_ROOM_CHAT_MES',
} as const;

export const WS_RESPONSE_STATUS = {
    SUCCESS: 'success',
    ERROR: 'error',
} as const;

export type WsAction = typeof WS_ACTION;
export type WsRequestEvent = (typeof WS_REQUEST_EVENTS)[keyof typeof WS_REQUEST_EVENTS];
export type WsResponseEvent = (typeof WS_RESPONSE_EVENTS)[keyof typeof WS_RESPONSE_EVENTS];
export type WsResponseStatus = (typeof WS_RESPONSE_STATUS)[keyof typeof WS_RESPONSE_STATUS];

export interface WsClientToServerRequest<T> {
    action: WsAction;
    data: {
        event: WsRequestEvent;
        data?: T;
    }
}

export interface WsServerResponseSuccess<T> {
    status: typeof WS_RESPONSE_STATUS.SUCCESS;
    event: WsResponseEvent;
    data: T;
}

export interface WsServerResponseError {
    status: typeof WS_RESPONSE_STATUS.ERROR;
    event: WsResponseEvent;
    mes: string;
}

export type WsResponse<T> = WsServerResponseSuccess<T> | WsServerResponseError;