import { useState } from "react";
import { VscChevronDown, VscChevronRight, VscPersonAdd, VscSearch } from "react-icons/vsc";
import { useAuth } from "../context/auth";
import { useChat } from "../context/chat";
import { PUBLIC_ROOM } from "../config";
import { BuddyIcon } from "./BuddyIcon";
import { StatusSelect } from "./StatusSelect";
import { GroupDialog } from "./GroupDialog";
import { groupKey } from "../utils/conversation";
import { MAX_DESCRIPTION, STATUS } from "../utils/status";

const Group = ({ title, count, open, onToggle, empty, children }) => (
  <section>
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full items-center gap-1 px-1 py-1 max-lg:py-1.5 text-left text-[12px] max-lg:text-sm text-[#1F3F5A] bg-gradient-to-b from-[#F4F8FB] to-[#E6EEF4] border-b border-[#DCE7EF] cursor-pointer hover:brightness-95"
    >
      {open ? <VscChevronDown className="shrink-0" /> : <VscChevronRight className="shrink-0" />}
      <span className="font-bold truncate">{title}</span>
      <span className="shrink-0">({count})</span>
    </button>
    {open && (children.length > 0 ? children : <p className="px-6 py-1 text-[11px] max-lg:text-sm max-lg:py-2 text-[#7D93A4]">{empty}</p>)}
  </section>
);

const Action = ({ onClick, children, label, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`shrink-0 px-1 max-lg:min-w-8 max-lg:min-h-8 max-lg:px-2 rounded-[3px] border border-[#B6D6E6] bg-white text-[11px] max-lg:text-sm text-[#0870B7] hover:bg-[#E5F7FF] cursor-pointer ${className}`}
  >
    {children}
  </button>
);

// Linha de contato: asterisco laranja quando há mensagem nova
const Row = ({ unread, selected, children }) => (
  <div
    className={`group flex items-center gap-1 max-lg:gap-2 pr-2 text-[12px] max-lg:text-sm ${selected ? "bg-[#CDE8FA]" : "hover:bg-[#EAF6FE]"}`}
  >
    <span aria-hidden="true" className="w-3 shrink-0 text-center text-base font-bold leading-none text-[#F59E0B]">
      {unread > 0 && "*"}
    </span>
    {children}
  </div>
);

// Mensagem pessoal: salva ao pressionar Enter ou sair do campo; Esc desfaz
const Description = ({ value, onSave }) => {
  const [draft, setDraft] = useState(null); // null = sem edição em andamento

  const save = async () => {
    if (draft === null) return;
    const description = draft.trim();
    // se falhar, o texto digitado continua no campo
    if (description === value || (await onSave(description))) setDraft(null);
  };

  return (
    <input
      type="text"
      value={draft ?? value}
      maxLength={MAX_DESCRIPTION}
      placeholder="<Digite uma mensagem pessoal>"
      aria-label="Mensagem pessoal"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(null);
      }}
      className="w-full mt-0.5 px-1 text-[11px] max-lg:text-sm text-[#2F5570] bg-transparent border border-transparent rounded-[3px] outline-none truncate hover:border-[#9CC3DA] focus:bg-white focus:border-[#48A9DE]"
    />
  );
};

// Nome de usuário: a edição começa pela foto; Enter ou sair do campo salva; Esc desfaz
const UserName = ({ value, draft, setDraft, error, onSave }) => {
  const [failed, setFailed] = useState(false);

  const save = async () => {
    if (draft === null) return;
    const name = draft.trim();
    // se falhar, o campo continua aberto com o que foi digitado
    const saved = !name || name === value || (await onSave(name));
    setFailed(!saved);
    if (saved) setDraft(null);
  };

  if (draft === null) return <span className="font-bold truncate">{value}</span>;

  return (
    <span className="flex flex-col min-w-0 flex-1">
      <input
        type="text"
        autoFocus
        value={draft}
        minLength={2}
        maxLength={30}
        aria-label="Nome de usuário"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            setFailed(false);
            setDraft(null);
          }
        }}
        className="w-full min-w-0 px-1 font-bold bg-white border border-[#48A9DE] rounded-[3px] outline-none"
      />
      {/* no celular o aviso do chat fica atrás deste menu */}
      {failed && error && (
        <span role="alert" className="text-[11px] max-lg:text-sm text-[#991B1B]">{error}</span>
      )}
    </span>
  );
};

// Nome do contato seguido da mensagem pessoal, como no MSN
const Name = ({ user, description, className = "" }) => (
  <span className="truncate" title={description || undefined}>
    <span className={className}>{user.name}</span>
    {description && <span className="text-[#7D93A4]"> - {description}</span>}
  </span>
);

export const ContactList = ({ open, onClose }) => {
  const { session } = useAuth();
  const { contacts, groups, onlineUsers, active, selectConversation, unread, changeContact, profile, updateProfile, notice } =
    useChat();
  const [search, setSearch] = useState("");
  const [closed, setClosed] = useState({});
  const [creating, setCreating] = useState(false);
  const [nameDraft, setNameDraft] = useState(null); // null = nome fora de edição

  const onlineById = new Map(onlineUsers.map((user) => [user.id, user]));
  const onlineIds = new Set(onlineById.keys());
  const statusOf = (id) => onlineById.get(id)?.status || "offline";
  const descriptionOf = (user) => onlineById.get(user.id)?.description ?? user.description;
  const known = new Set(
    [...contacts.friends, ...contacts.incoming, ...contacts.outgoing].map((item) => item.id),
  );

  const term = search.trim().toLowerCase();
  const matches = (user) => user.name.toLowerCase().includes(term);
  const byName = (a, b) => a.name.localeCompare(b.name);

  const others = onlineUsers
    .filter((user) => user.id !== session.user.id && !known.has(user.id) && matches(user))
    .sort(byName);
  const friends = contacts.friends
    .filter(matches)
    .sort((a, b) => onlineIds.has(b.id) - onlineIds.has(a.id) || byName(a, b));
  const friendsOnline = contacts.friends.filter((user) => onlineIds.has(user.id)).length;

  // durante a busca os grupos ficam abertos para mostrar os resultados
  const groupProps = (key) => ({
    open: Boolean(term) || !closed[key],
    onToggle: () => setClosed((prev) => ({ ...prev, [key]: !prev[key] })),
  });

  const select = (conversation) => {
    selectConversation(conversation);
    onClose();
  };

  const nameButton = "flex flex-1 min-w-0 items-center gap-1.5 py-1 max-lg:py-2 text-left cursor-pointer";

  return (
    <aside
      // fechada, fica fora da tela e invisível (fora também da navegação por teclado)
      className={`${open ? "translate-x-0 visible shadow-xl" : "-translate-x-full invisible"}
        lg:translate-x-0 lg:visible lg:shadow-none
        transition-[translate,visibility,box-shadow] duration-300 ease-in-out
        lg:transition-none
        flex flex-col absolute inset-y-0 left-0 z-20 w-64 max-lg:w-[85%] max-lg:max-w-80 lg:static lg:w-60 shrink-0
        min-h-0 bg-white border-r border-[#8FBBD6] text-[#1F3F5A]`}
    >
      {/* Cartão de perfil */}
      <div className="flex items-center gap-2 p-2 bg-gradient-to-b from-[#9FD0E8] via-[#D3ECF7] to-[#F2FAFE] border-b border-[#A9D9ED]">
        <button
          type="button"
          onClick={() => setNameDraft(profile.name)}
          title="Editar nome"
          aria-label="Editar nome"
          className="shrink-0 p-[3px] rounded-md border shadow cursor-pointer hover:brightness-105"
          style={{
            borderColor: STATUS[profile.status].border,
            background: `linear-gradient(${STATUS[profile.status].light}, ${STATUS[profile.status].dark})`,
          }}
        >
          <span className="w-11 h-11 rounded-[3px] flex items-center justify-center bg-gradient-to-b from-[#FFFFFF] to-[#CBE6F5] text-xl font-bold text-[#2F7FB5] uppercase">
            {[...profile.name][0]}
          </span>
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-[13px] max-lg:text-base">
            <UserName
              value={profile.name}
              draft={nameDraft}
              setDraft={setNameDraft}
              error={notice}
              onSave={(name) => updateProfile({ name })}
            />
            <span className="shrink-0 text-[12px] max-lg:text-sm">
              <StatusSelect compact value={profile.status} onChange={(status) => updateProfile({ status })} />
            </span>
          </div>
          <Description value={profile.description} onSave={(description) => updateProfile({ description })} />        </div>
        <button type="button" onClick={onClose} aria-label="Fechar contatos" className="lg:hidden self-start px-1 max-lg:size-8 text-sm max-lg:text-xl cursor-pointer">
          ×
        </button>
      </div>

      {/* Busca */}
      <div className="flex items-center gap-1.5 p-2 border-b border-[#D5E6F0] bg-[#F5FBFE]">
        <div className="relative flex-1 min-w-0">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar um contato..."
            aria-label="Buscar um contato"
            className="w-full pl-2 pr-6 py-1 max-lg:py-1.5 text-[12px] max-lg:text-sm bg-white border border-[#9CC3DA] rounded-[3px] outline-none focus:border-[#48A9DE]"
          />
          {!search && <VscSearch className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8AA5B8] pointer-events-none" />}
        </div>
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setClosed({ friends: true });
          }}
          aria-label="Adicionar um contato"
          title="Adicionar um contato"
          className="shrink-0 p-1 max-lg:p-1.5 text-[#2C7A22] rounded-[3px] hover:bg-[#E5F7FF] cursor-pointer"
        >
          <VscPersonAdd size={18} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        <Row selected={active === PUBLIC_ROOM} unread={unread[PUBLIC_ROOM]}>
          <button type="button" onClick={() => select(PUBLIC_ROOM)} className={nameButton}>
            <span className="flex shrink-0 -space-x-2">
              <BuddyIcon decorative />
              <BuddyIcon decorative />
            </span>
            <span className={`truncate ${unread[PUBLIC_ROOM] > 0 ? "font-bold" : ""}`}>Sala geral</span>
          </button>
        </Row>

        {contacts.incoming.length > 0 && (
          <Group title="Pedidos recebidos" count={contacts.incoming.length} {...groupProps("incoming")}>
            {contacts.incoming.filter(matches).map((user) => (
              <Row key={user.id}>
                <span className={`${nameButton} cursor-default`}>
                  <BuddyIcon status={statusOf(user.id)} />
                  <Name user={user} description={descriptionOf(user)} />
                </span>
                <Action label={`Aceitar ${user.name}`} onClick={() => changeContact("accept", user.id)}>✓</Action>
                <Action label={`Recusar ${user.name}`} onClick={() => changeContact("remove", user.id)}>✕</Action>
              </Row>
            ))}
          </Group>
        )}

        <Group
          title="Amigos"
          count={`${friendsOnline}/${contacts.friends.length}`}
          empty={term ? "Nenhum resultado." : "Nenhum contato ainda."}
          {...groupProps("friends")}
        >
          {friends.map((user) => (
            <Row key={user.id} selected={active === user.id} unread={unread[user.id]}>
              <button type="button" onClick={() => select(user.id)} className={nameButton}>
                <BuddyIcon status={statusOf(user.id)} />
                <Name
                  user={user}
                  description={descriptionOf(user)}
                  className={`${unread[user.id] > 0 ? "font-bold" : ""} ${onlineIds.has(user.id) ? "" : "text-[#7D93A4]"}`}
                />
                {unread[user.id] > 0 && <span className="shrink-0 text-[#0870B7]">({unread[user.id]})</span>}
              </button>
              {/* no toque não há hover, então o botão fica sempre visível em telas pequenas */}
              <Action
                label={`Remover ${user.name}`}
                className="lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100"
                onClick={() => {
                  if (window.confirm(`Remover ${user.name} dos contatos?`)) changeContact("remove", user.id);
                }}
              >
                ✕
              </Action>
            </Row>
          ))}
        </Group>

        <Group title="Grupos" count={groups.length} empty="" {...groupProps("groups")}>
          {[
            ...groups.filter(matches).map((group) => {
              const key = groupKey(group.id);
              return (
                <Row key={key} selected={active === key} unread={unread[key]}>
                  <button type="button" onClick={() => select(key)} className={nameButton}>
                    <span className="flex shrink-0 -space-x-2">
                      <BuddyIcon decorative />
                      <BuddyIcon decorative />
                    </span>
                    <span className={`truncate ${unread[key] > 0 ? "font-bold" : ""}`}>{group.name}</span>
                    {unread[key] > 0 && <span className="shrink-0 text-[#0870B7]">({unread[key]})</span>}
                  </button>
                </Row>
              );
            }),
            <div key="new" className="px-4 py-1">
              <Action label="Criar um grupo" onClick={() => setCreating(true)}>+ Novo grupo</Action>
            </div>,
          ]}
        </Group>

        <Group
          title="Online agora"
          count={others.length}
          empty={term ? "Nenhum resultado." : "Ninguém novo por aqui."}
          {...groupProps("others")}
        >
          {others.map((user) => (
            <Row key={user.id}>
              <span className={`${nameButton} cursor-default`}>
                <BuddyIcon status={user.status} />
                <Name user={user} description={user.description} />
              </span>
              <Action label={`Adicionar ${user.name}`} onClick={() => changeContact("request", user.id)}>
                Adicionar
              </Action>
            </Row>
          ))}
        </Group>

        {contacts.outgoing.length > 0 && (
          <Group title="Aguardando resposta" count={contacts.outgoing.length} {...groupProps("outgoing")}>
            {contacts.outgoing.filter(matches).map((user) => (
              <Row key={user.id}>
                <span className={`${nameButton} cursor-default`}>
                  <BuddyIcon status={statusOf(user.id)} />
                  <Name user={user} description={descriptionOf(user)} />
                </span>
                <Action label={`Cancelar pedido para ${user.name}`} onClick={() => changeContact("remove", user.id)}>
                  Cancelar
                </Action>
              </Row>
            ))}
          </Group>
        )}
      </div>

      {creating && <GroupDialog onClose={() => setCreating(false)} onCreated={onClose} />}
    </aside>
  );
};
