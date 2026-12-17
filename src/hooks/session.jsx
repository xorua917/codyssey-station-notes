import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/config";

const Session = createContext(null);

export function SessionProvider({ children }) {
  const [auth, setAuth] = useState({ ready: !supabase, user: null, error: "" });
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let revision = 0;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      revision++;
      if (active)
        setAuth({ ready: true, user: session?.user ?? null, error: "" });
    });
    const initial = revision;
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (active && revision === initial)
          setAuth({
            ready: true,
            user: data.session?.user ?? null,
            error: error ? "로그인 상태를 확인할 수 없습니다." : "",
          });
      })
      .catch(() => {
        if (active && revision === initial)
          setAuth({
            ready: true,
            user: null,
            error: "로그인 상태를 확인할 수 없습니다.",
          });
      });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  return <Session.Provider value={auth}>{children}</Session.Provider>;
}

export function useSession() {
  return useContext(Session);
}

const Notice = createContext(null);

export function NoticeProvider({ children }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 6000);
    return () => clearTimeout(timer);
  }, [message]);
  const value = useMemo(() => ({ message, notify: setMessage }), [message]);
  return <Notice.Provider value={value}>{children}</Notice.Provider>;
}

export function useNotice() {
  return useContext(Notice);
}
