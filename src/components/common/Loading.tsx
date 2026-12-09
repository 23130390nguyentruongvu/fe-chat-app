import "../common/styles/loading.scss";

interface LoadingMgs {
    message?: string;
}

function Loading({message = 'Đang tải...'}: LoadingMgs) {
    return (
        <div className="loading-wrapper" role="status" aria-live="polite">
            <div className={"loading-container"}>
                <div className="loading-spinner" role="progressbar" aria-label={message}></div>
                <p>{message}</p>
            </div>
        </div>
    );
}

export default Loading;