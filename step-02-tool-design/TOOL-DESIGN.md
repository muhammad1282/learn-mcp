# Note tool review

The intentionally unused [example](examples/bad-tool.ts) accepts arbitrary data and says nothing about side effects. A model cannot tell whether it reads or deletes. In contrast, list_notes returns titles and IDs, get_note requires a UUID, create_note bounds both text fields and delete_note flags the destructive effect. Hints help the host decide what to surface for approval. They cannot grant permission.

Try “Save a follow-up about the Lahore quote”, “Which follow-ups are open?”, “Read the whole quote note”, “List all note titles”, and “Remove the quote note I just reviewed”. Record actual choices in both clients. If the last two reads are confused, start their descriptions with “List titles only” and “Read one full body”.
