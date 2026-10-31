import {useAppDispatch, useAppSelector} from "../../../app/hooks.tsx";
import styles from "./styles/Sidebar.module.scss";
import * as React from "react";
import {setSearchKeyword} from "../../../slices/home/sidebarSlice.ts";

export function SearchUser() {
    const dispatch = useAppDispatch();
    const searchKeyWord = useAppSelector(state => state.sidebarHome.searchKeyword);

    const handleSearchChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        dispatch(setSearchKeyword(event.target.value));
    };

    return (
        <div className={styles.searchContainer}>
             <span className={styles.searchIcon} aria-hidden="true">
                <i className="fa-solid fa-magnifying-glass"></i>
            </span>

            <input
                type="text"
                className={styles.searchInput}
                placeholder="Tìm kiếm tên người dùng"
                value={searchKeyWord}
                onChange={handleSearchChange}/>

                {searchKeyWord && (
                    <button
                        type="button"
                        className={styles.clearSearch}
                        onClick={() => dispatch(setSearchKeyword(""))}
                        aria-label="Clear search">
                        <i className="fa-solid fa-x"></i>
                    </button>
                )}
        </div>
    );
}