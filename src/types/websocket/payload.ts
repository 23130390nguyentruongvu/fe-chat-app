export interface RegisterPayload {
    user: string;
    pass: string;
}

//Login
export interface LoginPayload {
    user: string;
    pass: string;
}

export interface LoginResponseData {
    RE_LOGIN_CODE: string;
}

//Relogin
export interface ReLoginPayload {
    user: string;
    code: string;
}

//List user/room
//Chứa dữ liệu khi gọi API GET_USER_LIST
export interface UserOrRoomData {
    name: string;
    type: 0 | 1;//0 là user, 1 là room
    actionTime: string;
}

export type ListUserOrRoomData = UserOrRoomData[];

//Room
interface UserInRoom {
    id: number;
    name?: string;
}

export interface CreateJoinOutRoomPayload {
    name: string;
}

export interface CreateJoinRoomSuccessData {
    name: string;
    user: UserInRoom[];
}

export interface OutRoomSuccessData {
    mes: string;
}

//Lấy lịch sử Chat của user và room
export interface ChatWithRoomOrUserPayload {
    name: string;
    page: number;
}

export interface ChatWithUserData {
    id: number;
    name: string;
    to: string;
    mes: string;
    createAt: string;
    type: 0 | 1;//Nếu thằng này chứa trong room thì phải cho 1
}

export interface ChatWithRoomSuccessData {
    id: number;
    name: string;
    own: string;
    createTime: string;
    userList: UserInRoom[];
    chatData: ChatWithUserData[];
}

//Gửi chat
export interface SendChatPayload {
    type: 'room' | 'people';
    to: string;
    mes: string;
}

export interface SendChatSuccessData {
    name: string;
    to: string;
    mes: string;
    type: 0 | 1;
}

//Check user online or exist
//Ta dùng để gửi vô các requets liên quan đến check user online/exist
export interface CheckUserOnlineOrExistPayload {
    user: string;
}

export interface CheckUserOnlineOrExistData {
    status: boolean
}