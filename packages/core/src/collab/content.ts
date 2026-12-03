import type { Schema } from "@tiptap/pm/model";
import {
  prosemirrorJSONToYDoc,
  prosemirrorJSONToYXmlFragment,
  yXmlFragmentToProsemirrorJSON,
} from "@tiptap/y-tiptap";
import * as Y from "yjs";

/** Y.XmlFragment holding the document. Editor, collab server and flip script all use it. */
export const COLLAB_FIELD = "default";

/** ProseMirror JSON of a collab doc. */
export function collabContent(ydoc: Y.Doc): Record<string, unknown> {
  return yXmlFragmentToProsemirrorJSON(ydoc.getXmlFragment(COLLAB_FIELD));
}

/** Rewrites `ydoc` to `json` as a diff (unchanged parts keep their items). */
export function setCollabContent(
  ydoc: Y.Doc,
  schema: Schema,
  json: Record<string, unknown>
) {
  prosemirrorJSONToYXmlFragment(schema, json, ydoc.getXmlFragment(COLLAB_FIELD));
}

export interface EncodedYDoc {
  state: Uint8Array;
  snapshot: Uint8Array;
}

/** A new Y.Doc holding `json`, as stored by the collab server. */
export function encodeContent(schema: Schema, json: Record<string, unknown>): EncodedYDoc {
  const ydoc = prosemirrorJSONToYDoc(schema, json, COLLAB_FIELD);
  const encoded = {
    state: Y.encodeStateAsUpdate(ydoc),
    snapshot: Y.encodeSnapshot(Y.snapshot(ydoc)),
  };
  ydoc.destroy();
  return encoded;
}
