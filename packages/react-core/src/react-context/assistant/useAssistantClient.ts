import { useResource } from "@assistant-ui/tap/react";
import { AssistantClient } from "../../client/AssistantClient";
import { asStore } from "../../utils/tap-store";

export const useAssistantClient = (
  config: AssistantClient.Config
): AssistantClient => {
  return useResource(asStore(AssistantClient(config)));
};
