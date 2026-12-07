/**
 * The list of contributions, in the order they happened.
 *
 * This is the only file anyone writes by hand. Everything else in the fixtures
 * is calculated from it. Adding a contribution here changes every snapshot
 * dated after it, which is the point.
 */

import type {
  CapturedLocation, ClaimEvidence, ClaimReference, ContributorId, ClaimId, EventId,
  FlagId, FlagReason, LanguageCode, MediaDerivative, MediaId, MediaKind,
  LinkSource, PassoverKind, ProcessingState, RecordChoices, RecordId, SiteId, SiteType,
  RenderingMethod, SourceType, SubmissionState, TimeWindow, TranscriptId,
  TranslationId,
} from '@sagas/contracts';

/**
 * A reference as a fixture writes it, with the words instead of their positions.
 * The reducer finds the positions, so nobody counts characters by hand.
 */
export type EventReference = Omit<ClaimReference, 'excerpt'> & { excerpt: string };

/**
 * A detail a dispute points at, as a fixture writes it. `at` is words in the claim it
 * targets, and `to` is the words in this claim's own text that replace them. `occurrence`
 * picks a repeat of `at`, counting from 1.
 */
export interface EventDetail {
  at: string;
  to: string;
  occurrence?: number;
}

/** Every contribution has an id, a time, and someone who made it. */
interface BaseEvent {
  id: EventId;
  at: string;
  /** Who did this. The literal string 'system' for setup events with no person behind them. */
  actorId: ContributorId;
}

export interface SiteCreated extends BaseEvent {
  kind: 'site_created';
  siteId: SiteId;
  slug: string;
  name: string;
  type: SiteType;
  aka: string[];
  coordinates: [number, number];
  address: string;
  city: string;
}

export interface ContributorRegistered extends BaseEvent {
  kind: 'contributor_registered';
  contributorId: ContributorId;
  displayName: string;
  institution?: string;
  /** Omitted means `guest`, which is every profile this semester. */
  verification?: 'guest' | 'verified';
}

export interface ClaimSubmitted extends BaseEvent {
  kind: 'claim_submitted';
  claimId: ClaimId;
  /**
   * The record the conversation this claim belongs to started from. One record
   * can produce several claims.
   */
  sourceRecordId: RecordId;
  /** Records attached as support. Optional. */
  evidence?: ClaimEvidence[];
  siteId: SiteId;
  text: string;
  sourceLanguage: LanguageCode;
  sourceLanguageText?: string;
  /** True when submitted in a language other than English with no rendering yet. */
  awaitingTranslation?: boolean;
  /** The stretch of a recording the claim points at. */
  window?: TimeWindow;
  references?: EventReference[];
  sourceType: SourceType;
}

export interface ClaimExtended extends BaseEvent {
  kind: 'claim_extended';
  claimId: ClaimId;
  /** The conversation's source record. The extension's own record, if it has one, is evidence. */
  sourceRecordId: RecordId;
  evidence?: ClaimEvidence[];
  targetClaimId: ClaimId;
  /** The details it adds to. Omitted when it's about the whole claim. */
  details?: { at: string; occurrence?: number }[];
  siteId: SiteId;
  text: string;
  sourceLanguage: LanguageCode;
  sourceLanguageText?: string;
  references?: EventReference[];
  sourceType: SourceType;
}

/**
 * Somebody disputes a claim, or some of its details. A dispute is a claim of its
 * own. What the claim says and its source record default from the dispute itself and
 * the claim it targets, so a fixture only spells them out when they differ.
 */
export interface ClaimDisputed extends BaseEvent {
  kind: 'claim_disputed';
  /** The dispute's own claim. */
  claimId: ClaimId;
  /** Defaults to the disputed claim's source record: the same conversation. */
  sourceRecordId?: RecordId;
  evidence?: ClaimEvidence[];
  /** Defaults to the reasoning. */
  text?: string;
  references?: EventReference[];
  /** Defaults to the disputed claim's. */
  sourceType?: SourceType;
  targetClaimId: ClaimId;
  /** The details it disputes. Omitted when it disputes the whole claim. */
  details?: EventDetail[];
  reasoning: string;
}

export interface PassoverRecorded extends BaseEvent {
  kind: 'passover_recorded';
  passoverId: string;
  claimId: ClaimId;
  passoverKind: PassoverKind;
  /** One visit to explore mode. */
  sessionId: string;
  /** Where it falls in that visit, counting from 1. */
  step: number;
}

/** The reader walked back over a passover. It stays stored and counts for nothing. */
export interface PassoverUndone extends BaseEvent {
  kind: 'passover_undone';
  passoverId: string;
}

export interface TranslationSubmitted extends BaseEvent {
  kind: 'translation_submitted';
  translationId: TranslationId;
  claimId: ClaimId;
  targetLanguage: LanguageCode;
  text: string;
}

export interface TranslationDisputed extends BaseEvent {
  kind: 'translation_disputed';
  disputeId: string;
  translationId: TranslationId;
  reasoning: string;
}

/**
 * One file arriving with a record.
 *
 * `storageKey` is where the bytes live in object storage. It is not a URL, and
 * nothing should turn it into one and keep it. Read links are generated when
 * somebody asks and they expire.
 */
export interface MediaDescriptor {
  mediaId: MediaId;
  kind: MediaKind;
  storageKey: string;
  contentType: string;
  byteSize: number;
  checksum?: string;
  originalFilename?: string;
  /** Defaults to 'uploaded'. Nothing has looked at the file yet. */
  processing?: ProcessingState;
  durationSeconds?: number;
  width?: number;
  height?: number;
  capturedAt?: string;
}

/** Somebody hands something over. */
export interface RecordSubmitted extends BaseEvent {
  kind: 'record_submitted';
  recordId: RecordId;
  siteId: SiteId;
  note?: string;
  text?: string;
  language?: LanguageCode;
  capturedAt?: string;
  capturedLocation?: CapturedLocation;
  media?: MediaDescriptor[];
  /** Set when the record is a web page. */
  link?: LinkSource;
  /** The collection it was handed over in, and the contributor's note on it. */
  collectionId?: string;
  collectionNote?: string;
  /** Defaults to the fixtures' invented choices: everything shared. */
  choices?: RecordChoices;
  /** Defaults to the fixtures' invented terms version. */
  termsVersion?: string;
  /** Defaults to 'submitted'. */
  submission?: SubmissionState;
}

/**
 * A background job finished with a file, or failed on it.
 *
 * This is the event that makes the difference between "your upload broke" and
 * "we are still working on it" visible to the person who uploaded.
 */
export interface MediaProcessed extends BaseEvent {
  kind: 'media_processed';
  mediaId: MediaId;
  recordId: RecordId;
  processing: ProcessingState;
  processingError?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  derivatives?: MediaDerivative[];
  /** Where the record goes next, if this finishing moves it along. */
  submission?: SubmissionState;
}

/** Somebody writes down what is on a recording. */
export interface TranscriptSubmitted extends BaseEvent {
  kind: 'transcript_submitted';
  transcriptId: TranscriptId;
  recordId: RecordId;
  language: LanguageCode;
  text: string;
  method: RenderingMethod;
  /** The part of the recording it covers. Omitted means all of it. */
  window?: TimeWindow;
  submission?: SubmissionState;
}

/** Somebody reports a record for review. Reasoning is required. */
export interface RecordFlagged extends BaseEvent {
  kind: 'record_flagged';
  flagId: FlagId;
  recordId: RecordId;
  reason: FlagReason;
  reasoning: string;
}

export type ContributionEvent =
  | SiteCreated
  | ContributorRegistered
  | ClaimSubmitted
  | ClaimExtended
  | ClaimDisputed
  | PassoverRecorded
  | PassoverUndone
  | TranslationSubmitted
  | TranslationDisputed
  | RecordSubmitted
  | MediaProcessed
  | TranscriptSubmitted
  | RecordFlagged;
