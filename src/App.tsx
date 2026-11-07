import './App.css'
import {useWebsocketServiceSubscriber} from "./app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "./websocketService.ts";
import Login from "./pages/login.tsx";

function App() {
  useWebsocketServiceSubscriber();
  useEffect(() => {
    wsService.connect(() => {
      console.log("Connected");
    });
  }, []);
  return (
    <Login/>
  )
}

export default App