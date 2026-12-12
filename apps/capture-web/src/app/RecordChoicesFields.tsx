import type { RecordChoices } from "@sagas/contracts";

/**
 * What a contributor chooses about sharing one record, as the forms hold it.
 * `rightToShare` is not here: both forms set it to true (see `toRecordChoices`).
 */
export interface SharingChoices {
  studentAccess: boolean;
  public: RecordChoices["public"];
  location: RecordChoices["location"];
  mentionsPeople: RecordChoices["mentionsPeople"];
}

/** The answers a form starts with. */
export const DEFAULT_SHARING: SharingChoices = {
  studentAccess: true,
  public: "yes",
  location: "remove",
  mentionsPeople: "not_sure",
};

/**
 * The contract's `recordChoices` for what the form holds.
 *
 * @param sharing - The answers on the form.
 */
export function toRecordChoices(sharing: SharingChoices): RecordChoices {
  return { rightToShare: true, ...sharing };
}

interface RecordChoicesFieldsProps {
  value: SharingChoices;
  onChange: (next: SharingChoices) => void;
  /** Turns the fields off, for example while a record is being saved. */
  disabled?: boolean;
}

/**
 * The "Sharing choices" part of the record forms: who may see the record, how
 * much of its location to keep, and whether it mentions other people. The
 * written form and the audio form both use it, so a contributor answers the
 * same questions either way.
 *
 * @param props - `value` is the current answers; `onChange` gets the full set
 *   of answers whenever one changes, so the page keeps them in its own state;
 *   `disabled` turns every field off, for example while a record is saving
 *   (default false).
 * @returns A "Sharing choices" fieldset with public visibility, location
 *   detail, mentions other people, and student access.
 */
export default function RecordChoicesFields({
  value,
  onChange,
  disabled = false,
}: RecordChoicesFieldsProps) {
  return (
    <fieldset className="record-choices" disabled={disabled}>
      <legend>Sharing choices</legend>
      <p>
        <label htmlFor="choice-public">Public visibility</label>{" "}
        <select
          id="choice-public"
          value={value.public}
          onChange={(event) =>
            onChange({
              ...value,
              public: event.currentTarget.value as RecordChoices["public"],
            })
          }
        >
          <option value="yes">Public now</option>
          <option value="later">Ask me later</option>
          <option value="no">Keep private</option>
        </select>
      </p>
      <p>
        <label htmlFor="choice-location">Location detail</label>{" "}
        <select
          id="choice-location"
          value={value.location}
          onChange={(event) =>
            onChange({
              ...value,
              location: event.currentTarget.value as RecordChoices["location"],
            })
          }
        >
          <option value="remove">Remove exact location</option>
          <option value="distance_only">Show distance only</option>
          <option value="keep">Keep location</option>
        </select>
      </p>
      <p>
        <label htmlFor="choice-people">Mentions other people</label>{" "}
        <select
          id="choice-people"
          value={value.mentionsPeople}
          onChange={(event) =>
            onChange({
              ...value,
              mentionsPeople: event.currentTarget
                .value as RecordChoices["mentionsPeople"],
            })
          }
        >
          <option value="not_sure">Not sure</option>
          <option value="no">No</option>
          <option value="living">Yes, living people</option>
          <option value="died">Yes, people who have died</option>
        </select>
      </p>
      <p>
        <label htmlFor="choice-student">
          <input
            id="choice-student"
            type="checkbox"
            checked={value.studentAccess}
            onChange={(event) =>
              onChange({ ...value, studentAccess: event.currentTarget.checked })
            }
          />{" "}
          Allow student teams building Sagas to view this record
        </label>
      </p>
    </fieldset>
  );
}
