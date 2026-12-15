// Uma conversa é a sala geral, o id de um amigo ou "group:<id>"
const PREFIX = "group:";

export const groupKey = (groupId) => `${PREFIX}${groupId}`;

export const groupIdOf = (conversation) =>
  conversation.startsWith(PREFIX) ? conversation.slice(PREFIX.length) : null;
