import { useState } from "react";
import { AeroDialog } from "./AeroDialog";
import { useAuth } from "../context/auth";
import { useChat } from "../context/chat";
import { groupKey } from "../utils/conversation";

const Button = ({ primary, className = "", ...props }) => (
  <button
    type="button"
    className={`aero-button ${primary ? "aero-button-default" : ""} ${className}`}
    {...props}
  />
);

// Sem groupId cria um grupo; com groupId mostra os membros dele
export const GroupDialog = ({ groupId, onClose, onCreated }) => {
  const { session } = useAuth();
  const { contacts, groups, createGroup, addGroupMembers, removeGroupMember, selectConversation } = useChat();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const group = groups.find((item) => item.id === groupId);
  if (groupId && !group) return null; // saiu ou foi removido

  const me = session.user.id;
  const isOwner = group?.owner === me;
  const memberIds = new Set(group?.members.map((member) => member.id));
  const available = contacts.friends.filter((friend) => !memberIds.has(friend.id));

  const toggle = (id) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  // as ações retornam a mensagem de erro, ou null se deu certo
  const run = async (action, onSuccess) => {
    setSaving(true);
    const message = await action();
    setSaving(false);
    setError(message || "");
    if (!message) onSuccess?.();
  };

  const submit = () => {
    if (saving || picked.length === 0) return;
    if (group) {
      run(() => addGroupMembers(group.id, picked), () => setPicked([]));
      return;
    }
    run(async () => {
      const { id, error: message } = await createGroup(name, picked);
      if (id) {
        selectConversation(groupKey(id));
        onCreated?.();
      }
      return message;
    }, onClose);
  };

  const remove = (userId, question) => {
    if (window.confirm(question)) {
      run(() => removeGroupMember(group.id, userId), userId === me ? onClose : undefined);
    }
  };

  return (
    <AeroDialog
      title={group ? group.name : "Novo grupo"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          {group && (
            <Button disabled={saving} className="mr-auto" onClick={() => remove(me, `Sair do grupo ${group.name}?`)}>
              Sair do grupo
            </Button>
          )}
          {(!group || isOwner) && (
            <Button primary type="submit" disabled={saving || picked.length === 0}>
              {group ? "Adicionar" : "Criar grupo"}
            </Button>
          )}
          <Button onClick={onClose}>Fechar</Button>
        </>
      }
    >
        <div className="flex flex-col gap-2">
          {!group && (
            <input
              type="text"
              autoFocus
              required
              minLength={2}
              maxLength={30}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome do grupo"
              aria-label="Nome do grupo"
              className="aero-input"
            />
          )}

          {group && (
            <>
              <p className="font-bold">Membros ({group.members.length})</p>
              <ul>
                {group.members.map((member) => (
                  <li key={member.id} className="flex items-center justify-between gap-2 py-0.5">
                    <span className="truncate">
                      {member.name}
                      {member.id === group.owner && <span className="text-[#7D93A4]"> (dono)</span>}
                      {member.id === me && <span className="text-[#7D93A4]"> (você)</span>}
                    </span>
                    {isOwner && member.id !== me && (
                      <Button disabled={saving} onClick={() => remove(member.id, `Remover ${member.name} do grupo?`)}>
                        Remover
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}

          {(!group || isOwner) && (
            <fieldset>
              <legend className="font-bold mb-1">{group ? "Adicionar amigos" : "Quem vai participar?"}</legend>
              {available.map((friend) => (
                <label key={friend.id} className="flex items-center gap-2 py-0.5 cursor-pointer">
                  <input type="checkbox" checked={picked.includes(friend.id)} onChange={() => toggle(friend.id)} />
                  <span className="truncate">{friend.name}</span>
                </label>
              ))}
              {available.length === 0 && (
                <p className="text-[12px] text-[#7D93A4]">
                  {contacts.friends.length ? "Todos os seus amigos já estão no grupo." : "Adicione um amigo primeiro."}
                </p>
              )}
            </fieldset>
          )}

          {error && <p role="alert" className="text-[12px] text-[#991B1B]">{error}</p>}
        </div>
    </AeroDialog>
  );
};
