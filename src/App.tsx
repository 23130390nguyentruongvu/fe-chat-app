import './App.css'
import Home from "./pages/Home.tsx";
import Register from "./pages/register.tsx";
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

  if (window.location.pathname === "/register") return <Register />;

  return (
    <Home/>
  )
}

export default App