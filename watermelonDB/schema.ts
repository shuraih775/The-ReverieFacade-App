import { appSchema, tableSchema } from "@nozbe/watermelondb";

/**
 * WatermelonDB app schema definition.
 *
 * Defines the `journal_logs` table with its columns.
 * Each column maps directly to a field in the `JournalLog` model.
 *
 * @constant
 * @type {import('@nozbe/watermelondb').AppSchema}
 */
export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: "journal_logs",
      columns: [
        { name: "mood", type: "string" },
        { name: "theme", type: "string" },
        { name: "time", type: "string" },
        { name: "duration", type: "string" },
        { name: "workDuringDream", type: "string" },
        { name: "dreamDescription", type: "string" },
        { name: "isRealisable", type: "string" },
        { name: "realisationPath", type: "string" },
        { name: "created_at", type: "number" },
      ],
    }),
  ],
});
