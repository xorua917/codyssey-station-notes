import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSession, useNotice } from "../hooks/session";
import { getClient, guestEnabled } from "../lib/config";
import { Action, Field, PageTitle, StatusPanel } from "../components/ui";

function authMessage(error) {
  if (error.code === "email_not_confirmed")
    return "가입한 이메일에서 확인 링크를 먼저 열어 주세요.";
  if (error.code === "invalid_credentials")
    return "이메일 또는 비밀번호를 확인해 주세요.";
  if (error.status === 429)
    return "요청이 많습니다. 잠시 후 다시 시도해 주세요.";
  if (error.code === "weak_password") return "더 긴 비밀번호를 사용해 주세요.";
  if (error.code === "anonymous_provider_disabled")
    return "이 프로젝트에서는 이메일 로그인을 이용해 주세요.";
  return "인증 요청을 완료하지 못했습니다. 연결과 입력값을 확인해 주세요.";
}

export function Login() {
  const { user, ready } = useSession();
  const { state } = useLocation();
  const target =
    state?.from === "/profile" || /^\/notes(?:\/|$)/.test(state?.from ?? "")
      ? state.from
      : "/notes";
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const { notify } = useNotice();
  if (!ready)
    return (
      <div className="wrap section">
        <StatusPanel kind="loading" title="계정을 확인하는 중입니다…" />
      </div>
    );
  if (user) return <Navigate to={target} replace />;
  async function authenticate(action, form) {
    if (busy.current) return;
    setProblem("");
    setMessage("");
    if (action !== "guest") {
      const next = {};
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        next.email = "이메일 형식을 확인해 주세요.";
      if (!password || (action === "signup" && password.length < 8))
        next.password =
          action === "signup"
            ? "비밀번호를 8자 이상 입력해 주세요."
            : "비밀번호를 입력해 주세요.";
      setErrors(next);
      const field = Object.keys(next)[0];
      if (field) {
        form.elements.namedItem(field)?.focus();
        return;
      }
    }
    busy.current = true;
    setPending(true);
    try {
      const auth = getClient().auth;
      const credentials = { email: email.trim(), password };
      let response;
      if (action === "guest") response = await auth.signInAnonymously();
      else if (action === "signup")
        response = await auth.signUp({
          ...credentials,
          options: {
            emailRedirectTo: window.location.origin + window.location.pathname,
          },
        });
      else response = await auth.signInWithPassword(credentials);
      if (response.error) {
        setProblem(authMessage(response.error));
        return;
      }
      if (!response.data.session) {
        setMessage("이메일의 가입 확인 링크를 연 뒤 로그인해 주세요.");
        setMode("login");
        setPassword("");
      } else notify("기록장을 열었습니다.");
    } catch (error) {
      setProblem(error.message);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const signup = mode === "signup";
  return (
    <div className="wrap section account">
      <PageTitle
        title={signup ? "기록장 만들기" : "기록장 로그인"}
        subtitle={
          state?.from
            ? "방문 기록을 작성하거나 고치려면 로그인해 주세요."
            : "나의 방문 기록을 계정에 보관합니다."
        }
      />
      <form
        noValidate
        aria-busy={pending}
        onSubmit={(e) => {
          e.preventDefault();
          authenticate(mode, e.currentTarget);
        }}
      >
        <fieldset disabled={pending}>
          <Field
            label="이메일"
            name="email"
            value={email}
            type="email"
            autoComplete="email"
            required
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((old) => ({ ...old, email: "" }));
            }}
          />
          <Field
            label="비밀번호"
            name="password"
            type="password"
            value={password}
            autoComplete={signup ? "new-password" : "current-password"}
            required
            error={errors.password}
            help={signup ? "8자 이상 입력해 주세요." : undefined}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((old) => ({ ...old, password: "" }));
            }}
          />
        </fieldset>
        {problem && (
          <p role="alert" className="form-error">
            {problem}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <Action type="submit" disabled={pending}>
          {pending ? "처리 중…" : signup ? "가입하기" : "로그인"}
        </Action>
      </form>
      <div className="account-options">
        <button
          className="text-button"
          disabled={pending}
          onClick={() => {
            setMode(signup ? "login" : "signup");
            setErrors({});
            setProblem("");
            setMessage("");
          }}
        >
          {signup ? "기존 계정으로 로그인" : "새 계정 만들기"}
        </button>
        {guestEnabled && (
          <>
            <Action
              kind="outline"
              disabled={pending}
              onClick={() => authenticate("guest")}
            >
              게스트로 시작
            </Action>
            <small>
              게스트 기록은 이 브라우저에서 로그인한 동안 다시 열 수 있습니다.
            </small>
          </>
        )}
      </div>
    </div>
  );
}

export function Profile() {
  const { user } = useSession();
  const { notify } = useNotice();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    setPending(true);
    setError("");
    try {
      const reply = await getClient().auth.signOut({ scope: "local" });
      if (reply.error) throw reply.error;
      notify("로그아웃했습니다.");
      navigate("/", { replace: true });
    } catch {
      setError("로그아웃하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="wrap section account">
      <PageTitle
        title="내 계정"
        subtitle={user.is_anonymous ? "게스트 기록장" : user.email}
      />
      {user.is_anonymous && (
        <p>로그아웃하면 이 게스트 기록장에 다시 들어올 수 없습니다.</p>
      )}
      <Link className="back-link" to="/notes">
        내 방문 기록 보기 →
      </Link>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <Action kind="outline" disabled={pending} onClick={signOut}>
        {pending ? "로그아웃 중…" : "로그아웃"}
      </Action>
    </div>
  );
}
