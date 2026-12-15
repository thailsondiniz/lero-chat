import { useState } from "react";
import { useAuth } from "../context/auth";
import { useChat } from "../context/chat";
import { PUBLIC_ROOM } from "../config";
import { ContactList } from "./ContactList";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { StatusSelect } from "./StatusSelect";
import { BuddyIcon } from "./BuddyIcon";
import { GroupDialog } from "./GroupDialog";
import { groupIdOf } from "../utils/conversation";

export const ChatRoom = () => {
  const { session } = useAuth();
  const { active, contacts, groups, presence, unread, onlineCount, connected, notice, profile, updateProfile } = useChat();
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
        <header className="flex items-center gap-2.5 px-3 py-2 text-[#1F3F5A] bg-gradient-to-b from-white via-[#DCF0FB] to-[#BFE2F5] border-b border-[#7FB8D8] shadow-[0_2px_5px_rgba(40,100,140,0.2)]">
          {/* bonequinhos: dois para sala ou grupo, um (com o status) na conversa 1v1 */}
          <span className="flex shrink-0 items-center justify-center w-9 h-9 rounded-[4px] border border-[#8FBBD6] bg-gradient-to-b from-white to-[#CBE6F5] shadow-sm">
            {friend ? (
              <BuddyIcon status={presence[friend.id] || "offline"} />
            ) : (
              <span className="flex -space-x-1.5">
                <BuddyIcon decorative />
                <BuddyIcon decorative />
              </span>
            )}
          </span>

          <div className="flex-1 min-w-0">
            <h2 className="truncate text-[15px] font-bold leading-tight">
              {active === PUBLIC_ROOM ? "Sala geral" : group ? group.name : friend?.name}
            </h2>
            <p className="truncate text-[11px] text-[#3F6C8A]">
              {!connected ? "conectando..." : group ? `${group.members.length} membros` : `${onlineCount} online`}
            </p>
          </div>

          {group && (
            <button type="button" onClick={() => setShowMembers(true)} className="aero-button shrink-0">
              Membros
            </button>
          )}

          {isGuest ? (
            <span className="flex items-center gap-1 min-w-0 text-xs text-[#3F6C8A]">
              <span className="truncate">Visitante: {session.user.name}</span>
              <StatusSelect compact value={profile.status} onChange={(status) => updateProfile({ status })} />
            </span>
          ) : (
            <button type="button" onClick={() => setShowContacts(true)} className="aero-button lg:hidden shrink-0">
              Contatos{pending > 0 && ` (${pending})`}
            </button>
          )}
        </header>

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
