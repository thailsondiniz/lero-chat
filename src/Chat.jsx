
import React, { useEffect, useState, useRef } from "react";
import { VscSend } from "react-icons/vsc";
import io from "socket.io-client";
import axios from "axios";
import MSN from '../src/assets/MSN_messenger_icon.png'
import backgroundImage from '../src/assets/Windows7_Img0.webp'
import imgAvatar from '../src/assets/msn-icon-16.png'
import { Rnd } from "react-rnd";



// Conexão com backend
const socket = io("http://localhost:3000");
const API_URL = "http://localhost:3000";

export const Chat = () => {
  const [name, setName] = useState(
    () => localStorage.getItem("name") || ""
  );

  const [tempName, setTempName] = useState("");
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [onlineCount, setOnlineCount] = useState(0);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      setChat((prev) => [...prev, msg]);
    });

    socket.on("onlineUsers", (count) => {
      setOnlineCount(count);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("onlineUsers");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [chat]);

  useEffect(() => {
    if (name) {
      socket.emit("join", name);

      axios
        .get(`${API_URL}/messages`)
        .then((res) => setChat(res.data))
        .catch((err) => console.error(err));
    }
  }, [name]);

  const handleJoin = () => {
    if (!tempName.trim()) return;

    localStorage.setItem("name", tempName);
    setName(tempName);
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const msg = {
      name,
      text: message,
    };

    socket.emit("sendMessage", msg);
    setMessage("");
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";

    const date = new Date(timestamp);

    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div
      className="
    w-full h-[100dvh]
    sm:h-screen
    flex items-center justify-center
    p-0 sm:p-5

    bg-cover
    bg-center
    bg-no-repeat
  "
      style={{
        backgroundImage: `url(${backgroundImage})`,
      }}
    >

      {/* JANELA PRINCIPAL */}
      <Rnd
        default={{
          x: 50,
          y: 50,
          width: 320,
          height: 200,
        }}
      >
        <div className="
        relative
        w-full h-full
        sm:w-[90%] sm:h-[80vh]
        md:w-[700px]
        lg:w-[800px]

        flex flex-col
        overflow-hidden

        rounded-2xl border border-white/20 bg-white/15 text-white  backdrop-blur-md
      ">

          {/* REFLEXO DA MOLDURA */}
          <div className="
          absolute inset-0
          rounded-[inherit]
          border border-white/40
          pointer-events-none
          z-30
        "/>

          {/* ================================= */}
          {/* BARRA SUPERIOR WINDOWS LIVE       */}
          {/* ================================= */}

          <div
            className="
    relative
    isolate
    h-[42px] min-h-[42px]
    flex items-center justify-between
    px-2
    overflow-hidden

    /* Transparência real */
    bg-white/[0.08]
    backdrop-blur-[16px]
    backdrop-saturate-[180%]

    border-b border-white/50

    shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.25),0_1px_5px_rgba(0,0,0,0.12)]
  "
          >

            {/* Brilho lateral */}
            <div
              className="
      absolute inset-0
      pointer-events-none
      bg-gradient-to-b
      from-white/35
      via-white/10
      to-transparent
    "
            />

            {/* Linha de brilho inferior */}
            <div
              className="
      absolute top-0 inset-x-0
      h-px
      bg-white/90
      pointer-events-none
    "
            />



            {/* Título */}
            <div className="
            relative z-10
            flex items-center gap-2
            text-[13px]
            font-medium
            tracking-tight
            text-[#082F49]
            drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)]
          ">
              <img src={MSN} alt="msn" className="w-7 sm:w-7 md:w-7 h-auto object-contain" />
              Lero Chat Messenger
            </div>

            {/* Controles da janela */}
            <div className="
            relative z-10
            flex items-start
            gap-[2px]
          ">

              {/* Minimizar */}
              <button
                type="button"
                aria-label="Minimizar"
                className="
                w-[27px] h-[23px]
                flex items-center justify-center

                rounded-b-[4px]
                border border-[#3288B8]

                bg-gradient-to-b
                from-[#E4FAFF]
                via-[#A9E3F9]
                to-[#4DA9D5]

                text-[#174B70]
                text-xs
                font-bold
                shadow-[inset_0_1px_1px_white,0_1px_2px_rgba(0,0,0,0.2)]

                hover:brightness-110
                active:brightness-90
              ">
                _
              </button>

              {/* Maximizar */}
              <button
                type="button"
                aria-label="Maximizar"
                className="
                w-[27px] h-[23px]
                flex items-center justify-center

                rounded-b-[4px]
                border border-[#3288B8]

                bg-gradient-to-b
                from-[#E4FAFF]
                via-[#A9E3F9]
                to-[#4DA9D5]

                text-[#174B70]
                font-bold
                shadow-[inset_0_1px_1px_white,0_1px_2px_rgba(0,0,0,0.2)]

                hover:brightness-110
                active:brightness-90
              ">
                □
              </button>

              {/* Fechar */}
              <button
                type="button"
                aria-label="Fechar"
                className="
                w-[28px] h-[23px]
                flex items-center justify-center

                rounded-b-[4px]
                border border-[#B94D43]

                bg-gradient-to-b
                from-[#FFD2C7]
                via-[#F36B5B]
                to-[#C82D26]

                text-white
                text-sm
                font-bold

                shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.2)]

                hover:brightness-110
                active:brightness-90
              ">
                ×
              </button>

            </div>
          </div>

          {/* ================================= */}
          {/* ÁREA DE MENSAGENS                 */}
          {/* ================================= */}

          <div className="
          relative
          flex-1
          overflow-y-auto
          p-4
          space-y-4

          bg-gradient-to-b
          from-[#BDEEFF]
          via-[#E7F8FF]
          via-[#F7FCFF]
          to-white
        ">

            {/* Reflexo superior da área */}
            <div className="
            absolute inset-x-0 top-0
            h-28
            bg-gradient-to-b
            from-white/35
            to-transparent
            pointer-events-none
          "/>
            {!name && (
              <div className="flex flex-col gap-5 p-2">
                <h2 className="text-black text-3xl font-light">Entrar no<br /> Lero Chat <span className="font-bold">Messanger</span></h2>
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    placeholder="Digite seu nome"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                    className="
                flex-1
                max-w-10/12
                min-w-0
                px-3 py-2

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

                  <button
                    onClick={handleJoin}
                    className="
                relative
                overflow-hidden
                max-w-min
                px-5 py-2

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
              ">
                    <span className="relative z-10">
                      Entrar
                    </span>

                    <div className="
                absolute inset-x-0 top-0 h-1/2
                bg-gradient-to-b
                from-white/40
                to-transparent
              "/>
                  </button>
                </div>
              </div>
            )}

            <div className="relative z-10 space-y-4">

              {chat.map((msg, i) => {

                {/* Mensagens do sistema */ }
                if (msg.system) {
                  return (
                    <div
                      key={i}
                      className="flex justify-center"
                    >
                      <span className="
                      text-[#66869B]
                      text-xs
                      italic
                      drop-shadow-[0_1px_1px_white]
                    ">
                        🟢 {msg.text}
                      </span>
                    </div>
                  );
                }

                {/* Mensagens normais */ }
                return (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.name === name
                      ? "items-end"
                      : "items-start"
                      }`}
                  >

                    <span className="
                    text-[12px]
                    text-[#527D9B]
                    mb-1
                  ">
                      {msg.name === name ? "Você" : msg.name},{" "}
                      {formatTime(msg.createdAt)}
                    </span>

                    <div className={`
                    relative
                    max-w-[80%]
                    sm:max-w-[65%]

                    px-3 py-2
                    rounded-[8px]

                    text-sm
                    break-words

                    border

                    shadow-[0_2px_5px_rgba(40,100,140,0.12)]

                    ${msg.name === name
                        ? `
                          bg-gradient-to-b
                          from-[#E5F7FF]
                          via-[#D7EEFC]
                          to-[#C6E5F7]

                          border-[#A8D6EF]
                          text-[#245477]
                        `
                        : `
                          bg-gradient-to-b
                          from-white
                          via-[#F8FCFF]
                          to-[#EAF5FA]

                          border-[#D1E5EF]
                          text-[#3B5364]
                        `
                      }
                  `}>

                      {/* Reflexo da mensagem */}
                      <div className="
                      absolute inset-x-1 top-[1px]
                      h-1/3
                      rounded-t-lg
                      bg-gradient-to-b
                      from-white/60
                      to-transparent
                      pointer-events-none
                    "/>

                      <p className="relative z-10">
                        {msg.text}
                      </p>

                    </div>
                  </div>
                );
              })}

              <div ref={messagesEndRef} />

            </div>
          </div>

          {/* ================================= */}
          {/* RODAPÉ / ENTRADA DE MENSAGENS     */}
          {/* ================================= */}

          {name && (
            <div className="
            relative
            flex items-center
            gap-3
            p-3 sm:p-4

            bg-gradient-to-b
            from-[#F5FCFF]
            via-[#EAF7FD]
            to-[#D8EDF8]

            border-t border-[#A9D9ED]

            shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]
          ">

              {/* Campo de mensagem */}
              <input
                type="text"
                placeholder="Digite uma mensagem..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && sendMessage()
                }
                className="
                flex-1
                min-w-0

                px-3 py-3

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

              {/* Botão enviar */}
              <button
                onClick={sendMessage}
                aria-label="Enviar mensagem"
                className="
                relative
                overflow-hidden

                w-[50px] h-[50px]
                min-w-[50px]

                flex items-center justify-center

                rounded-[6px]

                border border-[#0870B7]

                bg-gradient-to-b
                from-[#83D8FF]
                via-[#26A5EA]
                to-[#0873C1]

                shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.2)]

                hover:brightness-110
                active:brightness-90

                cursor-pointer
              ">

                {/* Reflexo */}
                <div className="
                absolute inset-x-0 top-0 h-1/2
                bg-gradient-to-b
                from-white/50
                to-transparent
                pointer-events-none
              "/>

                <VscSend
                  className="relative z-10 drop-shadow"
                  color="#FFFFFF"
                  size={25}
                />

              </button>

            </div>
          )}

        </div>
      </Rnd>

    </div>

  );
};
