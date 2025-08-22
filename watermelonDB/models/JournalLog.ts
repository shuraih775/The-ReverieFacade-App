import { Model } from "@nozbe/watermelondb";
import { field, date } from "@nozbe/watermelondb/decorators";

export default class JournalLog extends Model {
  static table = "journal_logs";

  @field("mood") mood!: string;
  @field("theme") theme!: string;
  @field("time") time!: string;
  @field("duration") duration!: string;
  @field("workDuringDream") workDuringDream!: string;
  @field("dreamDescription") dreamDescription!: string;
  @field("isRealisable") isRealisable!: string;
  @field("realisationPath") realisationPath!: string;
  @date("created_at") createdAt!: Date;
}
