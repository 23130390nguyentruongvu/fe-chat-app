import './App.css'
import Home from "./pages/Home.tsx";
import {useWebsocketServiceSubscriber} from "./app/hooks.tsx";
import {useEffect} from "react";
import {wsService} from "./websocketService.ts";

function App() {
  useWebsocketServiceSubscriber();
  useEffect(() => {
    wsService.connect(() => {
      console.log("Connected");
    });
  }, []);
  return (
    <Home/>
  )
}

export default App