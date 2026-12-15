import { useState } from "react";
import { useAuth } from "../context/auth";
import { useChat } from "../context/chat";
import { PUBLIC_ROOM } from "../config";
import { ContactList } from "./ContactList";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { StatusSelect } from "./StatusSelect";
import { GroupDialog } from "./GroupDialog";
import { groupIdOf } from "../utils/conversation";

export const ChatRoom = () => {
  const { session } = useAuth();
  const { active, contacts, groups, unread, onlineCount, connected, notice, profile, updateProfile } = useChat();
  const [showContacts, setShowContacts] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const isGuest = session.user.guest;
  const group = groups.find((item) => item.id === groupIdOf(active));

  const friend = contacts.friends.find((item) => item.id === active);
  const pending =
    contacts.incoming.length +
    Object.entries(unread)
      .filter(([conversation]) => conversation !== active)
      .reduce((total, [, count]) => total + count, 0);

  return (
    <div className="relative flex flex-1 min-h-0">
      {!isGuest && (
        <ContactList open={showContacts} onClose={() => setShowContacts(false)} />
      )}

      {/* em telas pequenas, tocar no chat recolhe a lista (sem acionar o que está por baixo) */}
      <div
        aria-hidden="true"
        onClick={() => setShowContacts(false)}
        className={`lg:hidden absolute inset-0 z-[15] bg-black/10 transition-[opacity,visibility] duration-300
          ${showContacts ? "opacity-100 visible" : "opacity-0 invisible"}`}
      />

      <div className="flex flex-col flex-1 min-w-0 min-h-0">
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs text-[#245477] bg-[#EAF7FD] border-b border-[#A9D9ED]">
          <span className="truncate font-bold">
            {active === PUBLIC_ROOM ? "Sala geral" : group ? group.name : `Conversa com ${friend?.name}`}
            <span className="font-normal text-[#527D9B]">
              {" "}· {!connected ? "conectando..." : group ? `${group.members.length} membros` : `${onlineCount} online`}
            </span>
          </span>

          {group && (
            <button
              type="button"
              onClick={() => setShowMembers(true)}
              className="ml-auto shrink-0 underline font-semibold text-[#0870B7] cursor-pointer"
            >
              Membros
            </button>
          )}

          {isGuest ? (
            <span className="flex items-center gap-1 min-w-0 text-[#527D9B]">
              <span className="truncate">Visitante: {session.user.name}</span>
              <StatusSelect compact value={profile.status} onChange={(status) => updateProfile({ status })} />
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setShowContacts(true)}
              className="lg:hidden shrink-0 underline font-semibold text-[#0870B7] cursor-pointer"
            >
              Contatos{pending > 0 && ` (${pending})`}
            </button>
          )}
        </div>

        <MessageList />

        {notice && (
          <p role="alert" className="px-3 py-1 text-xs text-center bg-[#FEE2E2] text-[#991B1B]">
            {notice}
          </p>
        )}

        {/* a key limpa o texto e o "digitando" ao trocar de conversa */}
        <MessageInput key={active} conversation={active} />
      </div>

      {showMembers && group && <GroupDialog groupId={group.id} onClose={() => setShowMembers(false)} />}
    </div>
  );
};
