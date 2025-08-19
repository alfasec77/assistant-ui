import { resource, tapMemo } from "@assistant-ui/tap";
import { tapActions } from "@assistant-ui/react-core";
import { EditComposerRuntime } from "../api/ComposerRuntime";
import { tapSubscribable } from "./util-hooks/tapSubscribable";
import { tapRefValue } from "./util-hooks/tapRefValue";
import { Attachment } from "../types";
import { MessageRole, RunConfig } from "../types/AssistantTypes";

export type EditComposerClientState = {
  readonly text: string;
  readonly role: MessageRole;
  readonly attachments: readonly Attachment[];
  readonly runConfig: RunConfig;
  readonly canCancel: boolean;
  readonly isEditing: boolean;
};

export type EditComposerClientActions = {
  readonly setText: (text: string) => void;
  readonly setRole: (role: MessageRole) => void;
  readonly setRunConfig: (runConfig: RunConfig) => void;
  readonly addAttachment: (file: File) => Promise<void>;
  readonly clearAttachments: () => Promise<void>;
  readonly reset: () => Promise<void>;
  readonly send: () => void;
  readonly cancel: () => void;
  
  readonly attachment: (idx: number) => {
    readonly remove: () => Promise<void>;
  };
};

export const EditComposerClient = resource(
  ({ runtime }: { runtime: EditComposerRuntime }) => {
    const runtimeState = tapSubscribable(runtime);
    const runtimeRef = tapRefValue(runtime);
    
    const state = tapMemo<EditComposerClientState>(() => {
      return {
        text: runtimeState.text,
        role: runtimeState.role,
        attachments: runtimeState.attachments,
        runConfig: runtimeState.runConfig,
        canCancel: runtimeState.canCancel,
        isEditing: runtimeState.isEditing,
      };
    }, [runtimeState]);
    
    const actions = tapActions<EditComposerClientActions>({
      setText: (text) => runtimeRef.current.setText(text),
      setRole: (role) => runtimeRef.current.setRole(role),
      setRunConfig: (runConfig) => runtimeRef.current.setRunConfig(runConfig),
      addAttachment: (file) => runtimeRef.current.addAttachment(file),
      clearAttachments: () => runtimeRef.current.clearAttachments(),
      reset: () => runtimeRef.current.reset(),
      send: () => runtimeRef.current.send(),
      cancel: () => runtimeRef.current.cancel(),
      
      attachment: (idx: number) => {
        return {
          remove: () => runtimeRef.current.getAttachmentByIndex(idx).remove(),
        };
      },
    });
    
    return {
      state,
      actions,
    };
  },
);