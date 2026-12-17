import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Route, Routes } from "react-router-dom";
import { SessionProvider, NoticeProvider } from "./hooks/session";
import { Layout } from "./components/Layout";
import { RequireSession } from "./components/RequireSession";
import { Action, PageTitle } from "./components/ui";
import { Home } from "./pages/Home";
import { Notes } from "./pages/Notes";
import { Record, NewRecord } from "./pages/Record";
import { Login, Profile } from "./pages/Account";
import "./style.css";

function NotFound() {
  return (
    <div className="wrap section">
      <PageTitle
        title="페이지를 찾을 수 없습니다"
        subtitle="주소를 확인하거나 기록 목록으로 이동해 주세요."
      />
      <Action to="/notes">기록 목록으로</Action>
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SessionProvider>
      <NoticeProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="notes" element={<Notes />} />
              <Route path="notes/:id" element={<Record />} />
              <Route element={<RequireSession />}>
                <Route path="notes/new" element={<NewRecord />} />
                <Route path="notes/:id/edit" element={<Record edit />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </HashRouter>
      </NoticeProvider>
    </SessionProvider>
  </StrictMode>,
);
