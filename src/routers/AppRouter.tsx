import React from "react";
import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import Home from "../pages/Home.tsx";
import {PublicRoute} from "./PublicRoute.tsx";
import Login from "../pages/Login.tsx";
import Register from "../pages/Register.tsx";
import {PATHS} from "./pathRoutes.ts";
import {ProtectedRoute} from "./ProtectedRoute.tsx";
import ChatArea from "../components/chat/chat_area/ChatArea.tsx";
import PageNotFound from "../pages/PageNotFound.tsx";

export const AppRouter: React.FC = () => {
    return (
      <BrowserRouter>
          <Routes>
              <Route path="/" element={<Navigate to={PATHS.CHAT.ROOT} replace />} />

              <Route element={<PublicRoute/>}>
                  <Route path={PATHS.LOGIN} element={<Login/>} />
                  <Route path={PATHS.REGISTER} element={<Register/>} />
              </Route>

              <Route element={<ProtectedRoute/>}>
                  <Route path={PATHS.CHAT.ROOT} element={<Home/>}>
                      <Route index element={<ChatArea/>}/>
                  </Route>
              </Route>

              <Route path="*" element={<PageNotFound/>} />
          </Routes>
      </BrowserRouter>
    );
}