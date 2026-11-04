export type WsAction = 'onchat';

export type WsRequestEvent =
    | 'REGISTER'
    | 'LOGIN'
    | 'RE_LOGIN'
    | 'LOGOUT'
    | 'GET_USER_LIST'
    | 'CREATE_ROOM'
    | 'JOIN_ROOM'
    | 'OUT_ROOM'
    | 'CHAT_PEOPLE_GET_MES'
    | 'SEND_CHAT'
    | 'CHAT_CHECK_USER_ONLINE'
    | 'CHAT_CHECK_USER_EXIST';

export type  WsResponseEvent =
    | WsRequestEvent
    | 'CHECK_USER_ONLINE'
    | 'CHECK_USER_EXIST'
    | 'GET_ROOM_CHAT_MES';

export interface WsClientToServerRequest<T> {
    action: WsAction;
    data: {
        event: WsRequestEvent;
        data?: T;
    }
}

export interface WsServerResponseSuccess<T> {
    status: 'success';
    event: WsResponseEvent;
    data: T;
}

export interface WsServerResponseError {
    status: 'error';
    event: WsResponseEvent;
    mes: string;
}

export type WsResponse<T> = WsServerResponseSuccess<T> | WsServerResponseError;