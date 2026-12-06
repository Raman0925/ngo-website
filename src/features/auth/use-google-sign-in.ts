import { useState } from "react";
import { useAuth } from "./use-auth";

export function useGoogleSignIn(returnTo: string) {
  const { signInWithGoogle } = useAuth();
  const [error, setError] = useState("");

  const signIn = async () => {
    setError("");
    try {
      await signInWithGoogle(returnTo);
    } catch {
      setError("We couldn't start Google sign-in. Please try again.");
    }
  };

  return { signIn, error };
}
