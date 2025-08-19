import { resource, tapMemo } from "@assistant-ui/tap";
import { AttachmentRuntime } from "../api/AttachmentRuntime";
import { tapSubscribable } from "./util-hooks/tapSubscribable";
import { Attachment } from "../types";

export type MessageAttachmentClientState = Attachment & {
  readonly source: "message";
};

export const MessageAttachmentClient = resource(
  ({ runtime }: { runtime: AttachmentRuntime & { source: "message" } }) => {
    const runtimeState = tapSubscribable(runtime);
    
    const state = tapMemo<MessageAttachmentClientState>(() => {
      return runtimeState as MessageAttachmentClientState;
    }, [runtimeState]);
    
    return {
      state,
      actions: {} as const,
    };
  },
);