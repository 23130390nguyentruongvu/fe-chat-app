import {type TypedUseSelectorHook, useDispatch, useSelector} from "react-redux";
import type {AppDispatch, RootState} from "./store.tsx";

//Lấy ra dispatch đúng kiểu của app
export const useAppDispatch = () => useDispatch<AppDispatch>();

//Dùng đêr tại nơi sử dụng ta có thể gọi ra các state hợp lệ của app hiện tại, dung kieu app
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

//Websocket
