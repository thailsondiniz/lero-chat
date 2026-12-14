import React, { useState, useEffect } from "react";
import { useChat } from "../context/ChatContext";
import MSN from "../assets/MSN_messenger_icon.png";

export const LoginForm = () => {
  const { 
    login, 
    register, 
    joinAsGuest, 
    authLoading, 
    authError, 
    authSuccess,
    isRegister, 
    setIsRegister, 
    setAuthError,
    setAuthSuccess,
    prefillEmail,
    prefillPassword,
    setPrefillEmail,
    setPrefillPassword,
  } = useChat();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tempName, setTempName] = useState("");

  // Pre-fill form when switching from register to login after success
  useEffect(() => {
    if (!isRegister && prefillEmail) {
      setEmail(prefillEmail);
      setPassword(prefillPassword);
      // Clear prefill after using it
      setPrefillEmail("");
      setPrefillPassword("");
    }
  }, [isRegister, prefillEmail, prefillPassword, setPrefillEmail, setPrefillPassword]);

  // Clear success message when user starts typing or switches mode
  useEffect(() => {
    if (authSuccess && (email || password)) {
      setAuthSuccess("");
    }
  }, [email, password, authSuccess, setAuthSuccess]);

  const handleLogin = (e) => {
    e.preventDefault();
    login(email, password);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    register(tempName, email, password);
  };

  const handleJoin = () => {
    joinAsGuest(tempName);
  };

  const handleKeyDown = (e, action) => {
    if (e.key === "Enter") {
      action(e);
    }
  };

  const handleSwitchMode = () => {
    setIsRegister(!isRegister);
    setAuthError("");
    setAuthSuccess("");
  };

  return (
    <div className="
      bg-gradient-to-b
      from-[#BDEEFF]
      via-[#E7F8FF]
      via-[#F7FCFF]
      to-white
      flex-1
      min-h-0
      w-full
      flex
      flex-col
      items-center
      justify-center
      overflow-auto
      px-4
      py-8
    ">
      {authError && (
        <div className="
          mb-3
          px-3
          py-2
          rounded-[5px]
          bg-[#FEE2E2]
          border border-[#FCA5A5]
          text-[#991B1B]
          text-[12px]
          text-center
        ">
          {authError}
        </div>
      )}
      
      {authSuccess && (
        <div className="
          mb-3
          px-3
          py-2
          rounded-[5px]
          bg-[#D1FAE5]
          border border-[#86EFAC]
          text-[#065F46]
          text-[12px]
          text-center
        ">
          {authSuccess}
        </div>
      )}

      <h2 className="
        text-black
        text-2xl
        sm:text-3xl
        lg:text-2xl
        font-light
        text-center
      ">
        {isRegister ? (
          <>Criar sua<br />conta</>
        ) : (
          <>Entrar no<br />Lero Chat <span className="font-bold">Messenger</span></>
        )}
      </h2>

      <div className={`flex flex-col w-full max-w-[550px] gap-3 p-3 sm:p-4 md:p-6 lg:p-8 items-center justify-center rounded-xl`}>
        <img
          src={MSN}
          alt="MSN"
          className="
            w-24
            sm:w-28
            md:w-32
            lg:w-36
            xl:w-40
            h-auto
            object-contain
            shrink-0
          "
        />

        <div className="
          flex
          flex-col
          w-full
          min-w-0
          gap-3
        ">
          {!isRegister && (
            <>
              <label className="text-black text-[13px]">Email:</label>
              <input
                type="email"
                placeholder="Digite seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, handleLogin)}
                className="
                  w-full
                  min-w-0
                  px-3
                  py-2
                  text-sm
                  text-[#34566C]
                  bg-white
                  border border-[#B6D6E6]
                  rounded-[5px]
                  outline-none
                  shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)]
                  placeholder:text-[#91A9B8]
                  focus:border-[#48A9DE]
                  focus:shadow-[0_0_4px_rgba(44,157,218,0.4)]
                "
              />
            </>
          )}

          {isRegister && (
            <>
              <label className="text-black text-[13px]">Nome:</label>
              <input
                type="text"
                placeholder="Digite seu nome"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="
                  w-full
                  min-w-0
                  px-3
                  py-2
                  text-sm
                  text-[#34566C]
                  bg-white
                  border border-[#B6D6E6]
                  rounded-[5px]
                  outline-none
                  shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)]
                  placeholder:text-[#91A9B8]
                  focus:border-[#48A9DE]
                  focus:shadow-[0_0_4px_rgba(44,157,218,0.4)]
                "
              />

              <label className="text-black text-[13px]">Email:</label>
              <input
                type="email"
                placeholder="Digite seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="
                  w-full
                  min-w-0
                  px-3
                  py-2
                  text-sm
                  text-[#34566C]
                  bg-white
                  border border-[#B6D6E6]
                  rounded-[5px]
                  outline-none
                  shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)]
                  placeholder:text-[#91A9B8]
                  focus:border-[#48A9DE]
                  focus:shadow-[0_0_4px_rgba(44,157,218,0.4)]
                "
              />
            </>
          )}

          <label className="text-black text-[13px]">Senha:</label>
          <input
            type="password"
            placeholder="•••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, isRegister ? handleRegister : handleLogin)}
            className="
              w-full
              min-w-0
              px-3
              py-2
              text-sm
              text-[#34566C]
              bg-white
              border border-[#B6D6E6]
              rounded-[5px]
              outline-none
              shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)]
              placeholder:text-[#91A9B8]
              focus:border-[#48A9DE]
              focus:shadow-[0_0_4px_rgba(44,157,218,0.4)]
            "
          />

          <div className="flex justify-center sm:justify-start mt-2">
            <button
              onClick={(e) => (isRegister ? handleRegister(e) : handleLogin(e))}
              className="
                relative
                overflow-hidden
                w-full
                sm:w-auto
                px-8
                py-2
                rounded-[5px]
                text-white
                text-sm
                font-semibold
                border border-[#0870B7]
                bg-gradient-to-b
                from-[#83D8FF]
                via-[#26A5EA]
                to-[#0873C1]
                shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.2)]
                hover:brightness-110
                active:brightness-90
                cursor-pointer
                {authLoading ? 'opacity-70 cursor-not-allowed' : ''}
              "
              disabled={authLoading}
            >
              <span className="relative z-10">
                {authLoading ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
              </span>
              <div className="
                absolute
                inset-x-0
                top-0
                h-1/2
                bg-gradient-to-b
                from-white/40
                to-transparent
              " />
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 mt-4 pt-2 border-t border-[#B6D6E6] w-full">
            <p className="text-[12px] text-[#527D9B] text-center m-0">
              {isRegister ? "Já tem uma conta? " : "Não tem uma conta? "}
              <button
                onClick={handleSwitchMode}
                className="text-[#0870B7] font-semibold underline cursor-pointer hover:opacity-80"
              >
                {isRegister ? "Fazer login" : "Criar uma conta"}
              </button>
            </p>

            <button
              onClick={handleJoin}
              className="text-blue-800 underline cursor-pointer hover:opacity-80 text-[13px]"
            >
              Entrar sem uma conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;