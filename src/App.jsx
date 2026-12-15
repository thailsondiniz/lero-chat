import { AuthProvider } from "./context/AuthProvider";
import { ChatProvider } from "./context/ChatProvider";
import { useAuth } from "./context/auth";
import { ChatWindow } from "./components/ChatWindow";

function Session() {
  const { session } = useAuth();

  // a key recria todo o estado do chat (e o socket) a cada login ou logout
  return (
    <ChatProvider key={session?.token ?? "anonimo"}>
      <ChatWindow />
    </ChatProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <Session />
    </AuthProvider>
  );
}

export default App;
