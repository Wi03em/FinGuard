
import { useContext } from "react";
import { PreferencesContext } from "./PreferencesContextCore";

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error(
      "usePreferences doit être utilisé à l'intérieur de PreferencesProvider."
    );
  }

  return context;
}
