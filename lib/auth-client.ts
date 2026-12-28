// ブラウザ側（画面）からログインの API を使うための部品
import { createAuthClient } from "better-auth/react";
import { adminClient, anonymousClient, usernameClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [usernameClient(), anonymousClient(), adminClient()],
});
