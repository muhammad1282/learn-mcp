// Deliberately excluded from the server. No constraints or useful intent.
import { z } from "zod";
export const confusingExample = {
  name: "do_it",
  schema: z.object({ data: z.unknown() }),
};
