import { createContext } from "react";

/**
 * True inside AppShell's topbar and footer, which are already a `<header>` and a
 * `<footer>`. An AppBar or Footer placed there drops its own landmark, so a screen
 * reader does not list the same bar twice.
 */
export const ShellSlotContext = createContext(false);
