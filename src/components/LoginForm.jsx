import { useState } from "react";
import { useAuth } from "../context/auth";
import { StatusSelect } from "./StatusSelect";
import MSN from "../assets/MSN_messenger_icon.png";

const Field = ({ label, id, ...props }) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id} className="text-black text-[13px]">{label}:</label>
    <input
      id={id}
      required
      className="w-full min-w-0 px-3 py-2 text-sm text-[#34566C] bg-white border border-[#B6D6E6] rounded-[5px]
        outline-none shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)] placeholder:text-[#91A9B8]
        focus:border-[#48A9DE] focus:shadow-[0_0_4px_rgba(44,157,218,0.4)]"
      {...props}
    />
  </div>
);

const LinkButton = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="text-[#0870B7] font-semibold underline cursor-pointer hover:opacity-80">
    {children}
  </button>
);

const SUBMIT_LABEL = { login: "Entrar", register: "Criar conta", guest: "Entrar como visitante" };

export const LoginForm = () => {
  const { login, register, joinAsGuest, authLoading, authError, setAuthError } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [status, setStatus] = useState("available");

  const switchMode = (next) => {
    setMode(next);
    setAuthError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess("");

    if (mode === "login") await login(email, password, status);
    else if (mode === "guest") await joinAsGuest(name, status);
    else if (await register(name, email, password)) {
      // email e senha continuam preenchidos para o login
      setMode("login");
      setSuccess("Conta criada com sucesso! Faça o login.");
    }
  };

  return (
    <div className="flex-1 min-h-0 w-full overflow-auto bg-gradient-to-b from-[#BDEEFF] via-[#F7FCFF] to-white">
      <div className="min-h-full flex flex-col items-center justify-center px-4 py-8">
        {authError && (
          <div role="alert" className="mb-3 px-3 py-2 rounded-[5px] bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] text-[12px] text-center">
            {authError}
          </div>
        )}
        {success && (
          <div role="status" className="mb-3 px-3 py-2 rounded-[5px] bg-[#D1FAE5] border border-[#86EFAC] text-[#065F46] text-[12px] text-center">
            {success}
          </div>
        )}

        <h2 className="text-black text-2xl sm:text-3xl lg:text-2xl font-light text-center">
          {mode === "register" ? "Criar sua conta" : (
            <>Entrar no<br />Lero Chat <span className="font-bold">Messenger</span></>
          )}
        </h2>

        <img src={MSN} alt="" className="w-24 sm:w-28 lg:w-32 h-auto object-contain shrink-0 my-3" />

        <form onSubmit={handleSubmit} className="flex flex-col w-full max-w-[500px] gap-3">
          {mode !== "login" && (
            <Field id="name" label="Nome" type="text" placeholder="Digite seu nome" autoComplete="nickname"
              minLength={2} maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          )}

          {mode !== "guest" && (
            <>
              <Field id="email" label="Email" type="email" placeholder="Digite seu email" autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <Field id="password" label="Senha" type="password" placeholder="•••••••"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                minLength={mode === "register" ? 6 : undefined}
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </>
          )}

          {mode !== "register" && (
            <div className="flex items-center gap-2 text-[13px] text-black">
              <span>Entrar como:</span>
              <StatusSelect value={status} onChange={setStatus} />
            </div>
          )}

          <div className="flex justify-center sm:justify-start mt-2">
            <button
              type="submit"
              disabled={authLoading}
              className="w-full sm:w-auto px-8 py-2 rounded-[5px] text-white text-sm font-semibold border border-[#0870B7]
                bg-gradient-to-b from-[#83D8FF] via-[#26A5EA] to-[#0873C1]
                shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.2)]
                hover:brightness-110 active:brightness-90 cursor-pointer
                disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {authLoading ? "Aguarde..." : SUBMIT_LABEL[mode]}
            </button>
          </div>
        </form>

        <div className="flex flex-col items-center gap-2 mt-4 pt-3 border-t border-[#B6D6E6] w-full max-w-[500px] text-[13px] text-[#527D9B]">
          {mode === "login" ? (
            <>
              <p>Não tem uma conta? <LinkButton onClick={() => switchMode("register")}>Criar uma conta</LinkButton></p>
              <LinkButton onClick={() => switchMode("guest")}>Entrar sem uma conta</LinkButton>
            </>
          ) : (
            <p>Já tem uma conta? <LinkButton onClick={() => switchMode("login")}>Fazer login</LinkButton></p>
          )}
        </div>
      </div>
    </div>
  );
};
