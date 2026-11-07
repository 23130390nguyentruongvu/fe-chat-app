import "../common/styles/loading.scss";

function Loading() {
    return(
        <div className={"loading-wrapper"}>
            <div className={"loading-container"}>
                <div className={"loading-spinner"}></div>
                <p>Đang tải...</p>
            </div>
        </div>
    );
}

export default Loading;