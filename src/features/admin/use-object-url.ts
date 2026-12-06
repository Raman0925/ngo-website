import { useEffect, useState } from "react";

/**
 * A temporary URL for previewing a chosen file ("" without one). The URL is released when
 * the file changes or the component goes away.
 */
export function useObjectUrl(file: File | null): string {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}
