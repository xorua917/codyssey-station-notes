import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useNotice, useSession } from "../hooks/session";
import { Action } from "./ui";

export function Brand({ link = true }) {
  const brand = (
    <>
      <span className="track-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        역노트<small lang="en">STATION NOTES</small>
      </span>
    </>
  );
  return link ? (
    <Link to="/" className="brand" aria-label="역노트 홈">
      {brand}
    </Link>
  ) : (
    <div className="brand">{brand}</div>
  );
}

export function Layout() {
  const { user } = useSession();
  const { message, notify } = useNotice();
  const { pathname } = useLocation();
  const main = useRef(null);
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current !== pathname) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
      previous.current = pathname;
    }
  }, [pathname]);
  return (
    <div className="app">
      <a
        className="skip"
        href="#content"
        onClick={(event) => {
          event.preventDefault();
          main.current.focus();
        }}
      >
        본문으로 이동
      </a>
      <header>
        <div className="bar wrap">
          <Brand />
          <nav aria-label="주요 메뉴">
            <NavLink to="/" end>
              홈
            </NavLink>
            <NavLink to="/notes" end>
              기록 목록
            </NavLink>
            <NavLink to={user ? "/profile" : "/login"}>
              {user ? "내 계정" : "로그인"}
            </NavLink>
          </nav>
          <Action to="/notes/new" className="header-write">
            <span aria-hidden="true">＋</span> 기록 쓰기
          </Action>
        </div>
      </header>
      <main ref={main} id="content" tabIndex="-1">
        <div className="route-page" key={pathname}>
          <Outlet />
        </div>
      </main>
      <footer className="wrap">
        <Brand link={false} />
        <span>나의 철도 여행 기록장</span>
      </footer>
      <div className="notice-region" role="status" aria-live="polite">
        {message && (
          <div>
            {message}
            <button onClick={() => notify("")} aria-label="알림 닫기">
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
