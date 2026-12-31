import React, { useEffect, useContext } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Routes, Route, Navigate } from "react-router-dom";
import "@src/app.css";

// import Crew from '@src/src/pages/Crew';

import Members from "@src/pages/members.js";
import LoginScreen from "@src/pages/login.js";
import ChangePasswordScreen from "@src/pages/changePassword.js";
import EmailAuth from "../server/EmailAuth.js";
import { UserAuthContext, UserAuthProvider } from "@src/hooks/UserAuthContext.js";
import RequireLogin from "@src/components/RequireLogin.js";

export default function App() {
  const { currentUser } = useContext(UserAuthContext);

  return (
    <Routes>
      <Route path="/" element={<LoginScreen />} />
      <Route
        path="/members"
        element={
          <RequireLogin user={currentUser}><Members /> </RequireLogin>
        }
      />
      <Route path="/login" element={<LoginScreen />} />
      <Route path="/change-password" element={<ChangePasswordScreen />} />
      <Route path="/email-test" element={<EmailAuth code={"123123"} />} />
    </Routes>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <BrowserRouter>
    <UserAuthProvider>
      <App />
    </UserAuthProvider>
  </BrowserRouter>,
);
