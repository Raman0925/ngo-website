import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useAuth } from "./use-auth";

export function ForgetPrivateDataOnSignOut() {
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (status === "signed-in") {
      wasSignedIn.current = true;
    } else if (status === "signed-out" && wasSignedIn.current) {
      wasSignedIn.current = false;
      queryClient.clear();
    }
  }, [status, queryClient]);

  return null;
}
