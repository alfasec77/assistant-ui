import { resource, tapMemo, tapResource } from "@assistant-ui/tap";
import { tapActions } from "@assistant-ui/react-core";
import { MessageRuntime } from "../api/MessageRuntime";
import { tapSubscribable } from "./util-hooks/tapSubscribable";
import { tapRefValue } from "./util-hooks/tapRefValue";
import {
  EditComposerClient,
  EditComposerClientActions,
  EditComposerClientState,
} from "./EditComposerClient";
import {
  MessagePartClientActions,
  MessagePartClientState,
} from "./MessagePartClient";
import {
  MessageAttachmentClientState,
} from "./MessageAttachmentClient";
import { ThreadMessage } from "../types";
import { SpeechState, SubmittedFeedback } from "../runtimes/core/ThreadRuntimeCore";
import { RunConfig } from "../types/AssistantTypes";

export type MessageClientState = {
  readonly id: string;
  readonly role: ThreadMessage["role"];
  readonly content: ThreadMessage["content"];
  readonly attachments: ThreadMessage["attachments"];
  readonly metadata: ThreadMessage["metadata"];
  readonly createdAt: ThreadMessage["createdAt"];
  readonly status: ThreadMessage["status"];
  
  readonly parentId: string | null;
  readonly isLast: boolean;
  
  readonly branchNumber: number;
  readonly branchCount: number;
  
  /**
   * @deprecated This API is still under active development and might change without notice.
   */
  readonly speech: SpeechState | undefined;
  readonly submittedFeedback: SubmittedFeedback | undefined;
  
  readonly composer: EditComposerClientState;
  readonly parts: readonly MessagePartClientState[];
  readonly messageAttachments: readonly MessageAttachmentClientState[];
};

export type MessageClientActions = {
  readonly composer: EditComposerClientActions;
  
  readonly reload: (config?: { runConfig?: RunConfig }) => void;
  /**
   * @deprecated This API is still under active development and might change without notice.
   */
  readonly speak: () => void;
  /**
   * @deprecated This API is still under active development and might change without notice.
   */
  readonly stopSpeaking: () => void;
  readonly submitFeedback: (feedback: { type: "positive" | "negative" }) => void;
  readonly switchToBranch: (options: {
    position?: "previous" | "next";
    branchId?: string;
  }) => void;
  readonly getCopyText: () => string;
  
  readonly part: (idx: number) => MessagePartClientActions;
  readonly toolCall: (toolCallId: string) => MessagePartClientActions;
  readonly attachment: (idx: number) => MessageAttachmentClientState;
};

export const MessageClient = resource(
  ({ runtime }: { runtime: MessageRuntime }) => {
    const runtimeState = tapSubscribable(runtime);
    const runtimeRef = tapRefValue(runtime);
    
    const composer = tapResource(
      EditComposerClient({
        runtime: runtime.composer,
      }),
    );
    
    const parts = tapMemo<readonly MessagePartClientState[]>(() => {
      return runtimeState.content.map((_, idx) => {
        const partRuntime = runtimeRef.current.getMessagePartByIndex(idx);
        return partRuntime.getState();
      });
    }, [runtimeState.content]);
    
    const messageAttachments = tapMemo<readonly MessageAttachmentClientState[]>(() => {
      if (!runtimeState.attachments) return [];
      return runtimeState.attachments.map((_, idx) => {
        const attachmentRuntime = runtimeRef.current.getAttachmentByIndex(idx);
        const state = attachmentRuntime.getState();
        if (state.source !== "message") return null;
        return state as MessageAttachmentClientState;
      }).filter(Boolean) as MessageAttachmentClientState[];
    }, [runtimeState.attachments]);
    
    const state = tapMemo<MessageClientState>(() => {
      return {
        id: runtimeState.id,
        role: runtimeState.role,
        content: runtimeState.content,
        attachments: runtimeState.attachments,
        metadata: runtimeState.metadata,
        createdAt: runtimeState.createdAt,
        status: runtimeState.status,
        
        parentId: runtimeState.parentId,
        isLast: runtimeState.isLast,
        
        branchNumber: runtimeState.branchNumber,
        branchCount: runtimeState.branchCount,
        
        speech: runtimeState.speech,
        submittedFeedback: runtimeState.submittedFeedback,
        
        composer: composer.state,
        parts,
        messageAttachments,
      };
    }, [runtimeState, composer.state, parts, messageAttachments]);
    
    const actions = tapActions<MessageClientActions>({
      composer: composer.actions,
      
      reload: (config) => runtimeRef.current.reload(config),
      speak: () => runtimeRef.current.speak(),
      stopSpeaking: () => runtimeRef.current.stopSpeaking(),
      submitFeedback: (feedback) => runtimeRef.current.submitFeedback(feedback),
      switchToBranch: (options) => runtimeRef.current.switchToBranch(options),
      getCopyText: () => runtimeRef.current.unstable_getCopyText(),
      
      part: (idx: number) => {
        const partRuntime = runtimeRef.current.getMessagePartByIndex(idx);
        return {
          addToolResult: partRuntime.addToolResult,
        };
      },
      
      toolCall: (toolCallId: string) => {
        const partRuntime = runtimeRef.current.getMessagePartByToolCallId(toolCallId);
        return {
          addToolResult: partRuntime.addToolResult,
        };
      },
      
      attachment: (idx: number) => {
        const attachmentRuntime = runtimeRef.current.getAttachmentByIndex(idx);
        return attachmentRuntime.getState() as MessageAttachmentClientState;
      },
    });
    
    return {
      state,
      actions,
    };
  },
);