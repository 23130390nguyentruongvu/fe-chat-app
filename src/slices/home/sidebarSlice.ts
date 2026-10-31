import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {User} from "../../types/chat/chat.ts";

//tmp
const initialUsers: User[] = [
    {
        id: 2,
        name: 'Nguyen Van B',
        avatar: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQx6tdiO9XvvI31nVS0GkHqNMW4MXXOTA03sHXlMBai-x35PJmho6bLZE8&s=10',
        lastMessage: 'Hey! How are you?',
        lastMessageTime: '10:30',
        isOnline: true,
    },
    {
        id: 3,
        name: 'Tran Thi C',
        avatar: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTH-GFpkEo58b4Hxsm5GZoxEb4HPOR-1YrxSessert0Nz9A8UdecXOQyEq6&s=10',
        lastMessage: 'See you tomorrow!',
        lastMessageTime: '09:45',
        isOnline: true,
    },
    {
        id: 4,
        name: 'Le Van D',
        avatar: 'https://ila.edu.vn/wp-content/uploads/2025/05/phim-hoat-hinh-doraemon-1.jpg',
        lastMessage: 'Thank you so much.',
        lastMessageTime: 'Yesterday',
        isOnline: false,
    },
    {
        id: 5,
        name: 'FireChat Bot',
        avatar: 'https://images2.thanhnien.vn/528068263637045248/2026/5/26/d1-1779783232179444687447.png',
        lastMessage: 'How can I help you?',
        lastMessageTime: 'Yesterday',
        isOnline: true,
    },
];

//State của sidebar trong home
interface SidebarState {
    users: User[];
    searchKeyword: string;
    selectedUserId: number | null;
}

const initialState: SidebarState = {
    users: initialUsers,
    searchKeyword: '',
    selectedUserId: null,
};

const sidebarSlice = createSlice({
    name: 'sidebarHome',
    initialState,
    reducers: {
        //Reducer tìm kiếm
        setSearchKeyword: (state, action: PayloadAction<string>) => {
            state.searchKeyword = action.payload;
        },

        //Người dùng đang được chọn hiện tại
        selectUser: (state, action: PayloadAction<number>) => {
            state.selectedUserId = action.payload;
        },

        clearSelectedUser: (state) => {
            state.selectedUserId = null;
        },

        setUsers: (state, action: PayloadAction<User[]>) => {
            state.users = action.payload;
        },
    },
});

export const {
    setSearchKeyword,
    selectUser,
    clearSelectedUser,
    setUsers,
} = sidebarSlice.actions;

export const sidebarHomeReducer = sidebarSlice.reducer;