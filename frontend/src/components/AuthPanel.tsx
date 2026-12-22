"use client";

import { useState, type FormEvent } from "react";
import { LogIn, LogOut, UserCheck } from "lucide-react";
import { authApi } from "@/lib/authApi";
import { ApiError } from "@/lib/http";
import type { AuthUser } from "@/types/commerce";

interface AuthPanelProps {
  user: AuthUser | null;
  checking: boolean;
  onAuthenticated: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function AuthPanel({
  user,
  checking,
  onAuthenticated,
  onLogout,
}: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (checking) {
    return <div className="text-sm text-slate-500">세션 확인 중...</div>;
  }
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
          <UserCheck className="h-4 w-4 text-emerald-600" />
          {user.name || user.loginId}
        </span>
        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          로그아웃
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await authApi.login({ loginId, password });
      } else {
        await authApi.register({ loginId, password, name });
      }
      await onAuthenticated();
      setPassword("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "인증에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-wrap items-center gap-2"
    >
      <input
        value={loginId}
        onChange={(e) => setLoginId(e.target.value)}
        placeholder="아이디"
        required
        className="w-28 rounded border px-2.5 py-1.5 text-sm"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="비밀번호"
        required
        className="w-32 rounded border px-2.5 py-1.5 text-sm"
      />
      {mode === "register" && (
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="이름"
          required
          className="w-24 rounded border px-2.5 py-1.5 text-sm"
        />
      )}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
      >
        <LogIn className="h-4 w-4" />
        {mode === "login" ? "로그인" : "가입"}
      </button>
      <button
        type="button"
        onClick={() => {
          setMode((m) => (m === "login" ? "register" : "login"));
          setError(null);
        }}
        className="text-xs text-slate-600 underline"
      >
        {mode === "login" ? "회원가입" : "로그인으로"}
      </button>
      {error && <span className="w-full text-xs text-red-600">{error}</span>}
    </form>
  );
}
