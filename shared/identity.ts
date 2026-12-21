import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

export const hostIdentityRpc = defineRpc({
  name: "host.identity",
  input: z.object({}),
  output: z.object({
    /** Stable per machine; names this host's sidebar item, so each host gets its own row. */
    key: z.string().regex(/^[a-z0-9]+$/),
    hostname: z.string(),
  }),
});
