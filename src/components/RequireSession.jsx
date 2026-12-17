import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "../hooks/session";
import { Action, StatusPanel } from "./ui";

export function RequireSession() {
  const { ready, user, error } = useSession();
  const location = useLocation();
  if (!ready)
    return (
      <div className="wrap section">
        <StatusPanel kind="loading" title="로그인 상태를 확인하는 중입니다…" />
      </div>
    );
  if (error)
    return (
      <div className="wrap section">
        <StatusPanel
          kind="error"
          title={error}
          action={<Action to="/login">로그인 열기</Action>}
        />
      </div>
    );
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet key={user.id} />;
}
