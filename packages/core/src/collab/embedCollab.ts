import { CollabManager } from "./CollabManager";
import { QirtaasHttpError } from "../services/fetchChannel";
import type { Channel } from "../services/transport";
import type { TokenManager } from "../services/tokenManager";

const decode = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

function tokenUserId(token: string): string {
  const payload = token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/");
  return String(JSON.parse(atob(payload)).user_id);
}

/** CollabManager for one SDK editor mount, over the /v1 embed-token channel. */
export function createEmbedCollabManager(
  url: string,
  data: Channel,
  tokens: TokenManager
): CollabManager {
  const manager = new CollabManager(url, {
    token: () => tokens.getValidToken(),
    userId: async () => tokenUserId(await tokens.getValidToken()),
    async snapshot(name) {
      try {
        const { ydoc_snapshot } = await data.get<{ ydoc_snapshot: string }>(
          `/collab/docs/${encodeURIComponent(name)}/snapshot/`
        );
        return decode(ydoc_snapshot);
      } catch (e) {
        if (e instanceof QirtaasHttpError && (e.status === 403 || e.status === 404)) {
          return null;
        }
        throw e;
      }
    },
  });
  manager.startSync();
  return manager;
}
