/**
 * ZAM mobile: standalone first run, recall/import/voice, and — once a learner
 * attaches a server database — pairing and its sync status.
 */

import { invoke } from "@tauri-apps/api/core";
import {
  checkPermissions,
  Format,
  openAppSettings,
  requestPermissions,
  scan,
} from "@tauri-apps/plugin-barcode-scanner";
import { openUrl } from "@tauri-apps/plugin-opener";
import {
  attachedMedia,
  renderCardText,
} from "../../desktop/src/card-text-render.js";
import {
  cardTopic,
  renderQuestionWithTopic,
} from "../../desktop/src/question-topic.js";
import {
  academyPracticeLink,
  type WebSourceLink,
  webSourceLink,
} from "../../desktop/src/source-link.js";
import { openExternalLink, wireExternalLink } from "./external-link.js";
import { createCellImportProgress } from "../../desktop/src/cell-import-progress.js";
import {
  beginTurn,
  completeTurn,
  createDiscussionState,
  type DiscussionCardContext,
  failTurn,
  openDiscussion,
  resetDiscussion,
} from "../../desktop/src/discussion.js";
import {
  parseZamPairPayload,
  serializeZamPairPayload,
  ZAM_PAIR_TYPE,
  ZAM_PAIR_VERSION,
  type ZamPairLlmEndpoint,
  type ZamPairPayloadV1,
} from "../../src/bridge/mobile-pairing.js";
import {
  OPENROUTER_PROVIDER,
  OPENROUTER_RECOMMENDED_MODELS,
} from "../../src/cli/llm/cloud-providers.js";
import {
  AI_TIER_PREFERENCES,
  type AiCapability,
  type AiPlatform,
  type AiTierPreference,
} from "../../src/kernel/ai/tier-preference.js";
import {
  countAnswerPoints,
  shouldShowPointCount,
} from "../../src/kernel/library/answer-points.js";
import {
  bonusCandidates,
  enrolBonusAtom,
} from "../../src/kernel/library/bonus.js";
import {
  BUNDLED_TILES,
  type BundledCellStatus,
  type BundledTile,
  bundledCellInfoForTile,
  collectAcademyCards,
  enrolBundledCell,
  getBundledCellsWithStatus,
  installedAcademyCells,
} from "../../src/kernel/library/bundled-cells.js";
import {
  ACADEMY_GRADE_CROSS,
  type AcademyCellFacet,
  type AcademyGradeFilter,
  type AcademyTaxonomy,
  buildAcademyGradeTiles,
  buildAcademySchoolOptions,
  buildAcademySubjectTiles,
  DEFAULT_ACADEMY_TAXONOMY,
  enrichAcademyCells,
  filterAcademyCells,
  formatAcademyGrades,
  sortAcademyCellsForDisplay,
} from "../../src/kernel/library/academy-browse.js";
import {
  type AcademyCatalogEntry,
  type AcademyIndex,
  bundleStandsIn,
  userHoldsAcademyAppCards,
} from "../../src/kernel/library/academy-catalog.js";
import { compareTileVersions } from "../../src/kernel/library/tile-version.js";
import {
  fetchMobileAcademyCatalog,
  fetchMobileAcademyCell,
  fetchMobileAcademyIndex,
} from "./academy.js";
import {
  type AcademyImportRow,
  academyImportAction,
  academyPreviewLabel,
  completeAcademyImportRow,
} from "./academy-import-view.js";
import {
  assessPrecondition,
  getPreconditionCandidates,
} from "../../src/kernel/library/precondition-assessment.js";
import {
  getPullForwardCandidates,
  pullForwardCards,
} from "../../src/kernel/library/pull-forward.js";
import {
  getTokenMedia,
  type TokenMedia,
} from "../../src/kernel/models/media.js";
import { getSetting } from "../../src/kernel/models/settings.js";
import type {
  AnswerPresentation,
  RecallReason,
} from "../../src/kernel/recall/answer-presentation.js";
import {
  buildReviewQueue,
  type ReviewQueue,
} from "../../src/kernel/scheduler/queue.js";
import { unburySiblingCards } from "../../src/kernel/scheduler/siblings.js";
import {
  DEFAULT_STUDY_LEARNING_SETTINGS,
  getStudyLearningSettings,
  getStudyWorkloadSettings,
  STUDY_WORKLOAD_PRESETS,
  type StudyLearningMode,
  type StudyLearningSettings,
  type StudyWorkloadPreset,
  type StudyWorkloadSettings,
  setStudyLearningSettings,
  setStudyWorkloadSettings,
  type UpdateStudyLearningInput,
} from "../../src/kernel/scheduler/study-settings.js";
import {
  connectCloudModel,
  connectedCloudLabel,
  disconnectCloudModel,
  migrateStaleCloudDefaults,
} from "./ai/connect.js";
import { embedInBackground } from "./ai/embedder.js";
import {
  checkEndpoint,
  ENDPOINT_CAPABILITIES,
  type EndpointCapability,
  type EndpointError,
  listEndpoints,
  type ManagedEndpoint,
  moveEndpoint,
  removeEndpoint,
  saveEndpoint,
} from "./ai/endpoints.js";
import {
  AI_TIER_PREFERENCE_STORAGE_KEY,
  type AiSettingsRow,
  buildAiSettingsRows,
  parseStoredAiPreferences,
  readAiPreference,
  serializeAiPreferences,
} from "./ai/tier-preference.js";
import {
  NoTranslationBackendError,
  TranslationFailedError,
  translateCard,
} from "./ai/translate.js";
import { prepareMobileChoiceOptions } from "./choice-generate.js";
import { discussMobileReview } from "./discuss.js";
import {
  evaluateMobileAnswer,
  evaluationCompleteness,
  evaluationSpeech,
  type MobileEvaluationResult,
  NoEvaluationBackendError,
  type OnDeviceLlmGenerateResult,
  type OnDeviceLlmStatus,
} from "./evaluate.js";
import {
  applyStaticTranslations,
  cardWord,
  getLocale,
  resolveLocale,
  setLocale,
  t,
  tf,
} from "./i18n.js";
import {
  deviceFileKind,
  MaterialFileError,
  readDeviceMaterialFile,
} from "./image-import.js";
import {
  analyzeMaterialOnDevice,
  confirmMaterialOnDevice,
  type DeviceMaterialFile,
  listImportBonus,
  resolveMaterialEndpoints,
  reviewMaterialOnDevice,
  takeImportBonus,
} from "./material-import.js";
import {
  createReviewState,
  type MaterialReviewState,
  renderMaterialReview,
} from "./material-review-view.js";
import {
  confirmMobileImport,
  type MobileTokenDraft,
  parseMobileImport,
} from "./import.js";
import {
  isDraftEntry,
  type LibraryEntry,
  listLibrary,
  pauseCard,
  publishLibraryCard,
  removeCard,
  resumeCard,
  saveCardEdit,
  searchLibrary,
} from "./library.js";
import {
  diagnoseMobileCloudCapability,
  resolveMobileCloudChain,
} from "./model-registry.js";
import type { MultiDraftController } from "./multi-draft.js";
import { createTauriDatabase } from "./provider.js";
import {
  formatTimeInput,
  millisUntilNext,
  parseReminderConfig,
  parseTimeInput,
  REMINDER_STORAGE_KEY,
  createReminderNotes,
  dueCards,
  type ReminderConfig,
} from "./reminder.js";
import {
  type ChoicePick,
  type MobileReviewRatingResult,
  type MobileReviewRestoreResult,
  MobileReviewSession,
  type MobileReviewSummary,
} from "./review-session.js";
import {
  completeFirstRun,
  type LocalSetup,
  prepareLocalLibrary,
  prepareStandaloneLaunch,
} from "./setup/first-run.js";
import {
  type ConnectionTurn,
  createConnectionCoordinator,
  createRemoteSchemaUpgrader,
  finishRemoteStartup,
  prepareRemoteReviewStart,
  type RemoteStartupResumeOutcome,
  type ReviewStartGate,
  recoverRemoteOnline,
  toggleHabitsShown,
} from "./setup/remote-schema.js";
import { starterCards } from "./setup/starter-content.js";
import {
  REMOTE_NOT_EMPTY,
  SOURCE_NOT_LOCAL,
  upgradeToServerDatabase,
} from "./setup/upgrade.js";
import { initSetupWizard, type SetupChoices } from "./setup/wizard.js";
import { synthesizeViaCloud, transcribeViaCloud } from "./speech.js";
import {
  loadStatsView,
  type StatsFormatters,
  type StatsPeriod,
  type StatsView,
} from "./stats.js";
import {
  type BonusOffer,
  bonusBecause,
  type ImportBonusOffer,
  importBonusOffer,
  keepGoingCardIds,
  matchUnassessedPrecondition,
  type PreconditionOffer,
} from "./study-offers.js";
import { createMobileAtlas, kernelAtlasSource } from "./atlas.js";
import {
  createHabitsPainter,
  habitsElements,
} from "../../desktop/src/habits/habits-painter.js";
import {
  createHabitsController,
  habitError,
  type HabitsController,
} from "../../desktop/src/habits/habits-view.js";
import {
  kernelHabitsSource,
  readCleaningOfferShown,
  readHabitsShown,
  writeCleaningOfferShown,
  writeHabitsShown,
} from "./habits-source.js";
import { classifySyncError, SyncError, syncWithRetry } from "./sync.js";
import { createNav } from "./ui/nav.js";
import {
  initRadioGroupKeyboard,
  radioGroupHasPendingFocus,
  syncRadioGroupTabStops,
} from "./ui/radio-group.js";
import {
  DEFAULT_MOBILE_UPDATE_MANIFEST,
  type MobileUpdateInfo,
} from "./update.js";
import {
  MOBILE_REQUEST_MAX_BYTES,
  type VisionRequestFn,
} from "./vl-import.js";
import { materialSelectionOfKinds } from "../../src/cli/llm/material-prompt.js";
import {
  buildMobileAvailability,
  cloudSpeechAvailability,
  createMobileTieredVoicePort,
  HandsFreeReviewController,
  isVoiceModeUsable,
  type MobileVoiceCapabilities,
  type MobileVoiceNative,
  planLeavesDevice,
  readStoredVoicePreference,
  resolveVoiceEnginePlan,
  resolveVoiceLocale,
  VOICE_ENGINE_PREFERENCES,
  VOICE_PREFERENCE_STORAGE_KEY,
  type VoiceEnginePlan,
  type VoiceEnginePreference,
  type VoiceLocale,
  type VoicePort,
  voiceUnavailableKey,
} from "./voice.js";

const db = createTauriDatabase((command, args) => invoke(command, args));
const remoteSchema = createRemoteSchemaUpgrader(db);
const connectionCoordinator = createConnectionCoordinator({
  onSupersede: () => remoteSchema.cancel(),
});
const showUpgrade = () => setStatus(t("upgrading_server_db"));
let remoteStartupIncomplete = false;
let remoteDashboardRecoveryNeeded = false;
const nav = createNav();
type SettingsViewMode = "simple" | "advanced";
const SETTINGS_VIEW_MODE_STORAGE_KEY = "zam:settings-view-mode";

function loadSettingsViewMode(): SettingsViewMode {
  try {
    return localStorage.getItem(SETTINGS_VIEW_MODE_STORAGE_KEY) === "advanced"
      ? "advanced"
      : "simple";
  } catch {
    return "simple";
  }
}

let settingsViewMode = loadSettingsViewMode();

interface DatabaseDescription {
  mode: "local" | "remote" | "closed";
  location?: string;
  sizeBytes?: number;
}

/**
 * Settings says where the library lives, in the learner's terms. On a
 * device-local library that line is the whole answer to "where is my
 * learning, and what would I lose" — which is why it carries the size rather
 * than a file path nobody can act on.
 */
async function refreshStorageRow(): Promise<void> {
  const row = document.getElementById("settings-storage");
  if (!row) return;
  try {
    const info = await invoke<DatabaseDescription>("db_describe");
    if (info.mode === "remote") {
      row.textContent = t("storage_server");
      return;
    }
    const megabytes = (info.sizeBytes ?? 0) / 1_000_000;
    row.textContent = tf("storage_local", {
      // toFixed would print "0.2" in German, where the separator is a comma.
      size:
        megabytes < 0.1
          ? "< 0,1"
          : megabytes.toLocaleString(undefined, {
              maximumFractionDigits: 1,
            }),
    });
  } catch {
    // A settings row is never worth an error dialog.
    row.textContent = "—";
  }
}
const reviewSession = new MobileReviewSession(db, localStorage);
let preconditionCache: PreconditionOffer[] = [];
let bonusIgnoredThisSession = false;
/** A material import's review list waiting for the learner's choices. */
let materialState: MaterialReviewState | null = null;
let pendingSessionSummary: MobileReviewSummary | null = null;

function element<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing element #${id}`);
  return node as T;
}

const scanButton = element<HTMLButtonElement>("scan-pairing-code");
const cameraSettingsButton = element<HTMLButtonElement>("camera-settings");
const cancelPairingButton = element<HTMLButtonElement>("cancel-pairing");
const pairingBackButton = element<HTMLButtonElement>("pairing-back");
const manualForm = element<HTMLFormElement>("manual-pairing-form");
const manualSubmitButton = manualForm.querySelector<HTMLButtonElement>(
  'button[type="submit"]',
);

function setPairingBusy(busy: boolean): void {
  scanButton.disabled = busy;
  if (manualSubmitButton) manualSubmitButton.disabled = busy;
  cancelPairingButton.disabled = busy;
  pairingBackButton.disabled = busy;
}
const manualUrl = element<HTMLInputElement>("manual-sync-url");
const manualToken = element<HTMLInputElement>("manual-auth-token");
const manualUser = element<HTMLInputElement>("manual-user-id");
const pairingStatus = element<HTMLParagraphElement>("pairing-status");
const learner = element<HTMLElement>("learner");
const connection = element<HTMLElement>("connection");
const statusLine = element<HTMLParagraphElement>("status");
const summary = element<HTMLElement>("summary");
const queueList = element<HTMLOListElement>("queue");
const startReviewButton = element<HTMLButtonElement>("start-review");
const queueOffer = element<HTMLElement>("queue-offer");
const queueOfferTitle = element<HTMLElement>("queue-offer-title");
const queueOfferBody = element<HTMLElement>("queue-offer-body");
const queueOfferActions = element<HTMLElement>("queue-offer-actions");
const reviewOffer = element<HTMLElement>("review-offer");
const reviewOfferTitle = element<HTMLElement>("review-offer-title");
const reviewOfferBody = element<HTMLElement>("review-offer-body");
const reviewOfferActions = element<HTMLElement>("review-offer-actions");
const reviewCard = element<HTMLElement>("review-card");
const openImportButton = element<HTMLButtonElement>("open-import");
const statsSummary = element<HTMLParagraphElement>("stats-summary");
const statsRows = element<HTMLElement>("stats-rows");
const importFile = element<HTMLInputElement>("import-file");
const importInput = element<HTMLTextAreaElement>("import-input");
const importImage = element<HTMLInputElement>("import-image");
const prepareImportButton = element<HTMLButtonElement>("prepare-import");
const decomposeImageButton = element<HTMLButtonElement>("decompose-image");
const materialReview = element<HTMLElement>("material-review");
const materialReviewElements = {
  meta: element<HTMLElement>("material-review-meta"),
  notice: element<HTMLElement>("material-review-notice"),
  list: element<HTMLElement>("material-review-list"),
  confirm: element<HTMLButtonElement>("material-review-confirm"),
  areaOptions: element<HTMLDataListElement>("material-review-areas"),
};
const materialReviewCancel = element<HTMLButtonElement>(
  "material-review-cancel",
);
const materialReviewStatus = element<HTMLParagraphElement>(
  "material-review-status",
);
const cancelImportButton = element<HTMLButtonElement>("cancel-import");
const importStatus = element<HTMLParagraphElement>("import-status");
const importDraftForm = element<HTMLFormElement>("import-draft-form");
const importDraftProgress = element<HTMLParagraphElement>(
  "import-draft-progress",
);
const importSlug = element<HTMLInputElement>("import-slug");
const importTitle = element<HTMLInputElement>("import-title");
const importConcept = element<HTMLTextAreaElement>("import-concept");
const importDomain = element<HTMLInputElement>("import-domain");
const importBloom = element<HTMLSelectElement>("import-bloom");
const importQuestion = element<HTMLTextAreaElement>("import-question");
const importContext = element<HTMLTextAreaElement>("import-context");
const importSourceLink = element<HTMLInputElement>("import-source-link");
const importPrerequisites = element<HTMLInputElement>("import-prerequisites");
const importKnowledgeContexts = element<HTMLInputElement>(
  "import-knowledge-contexts",
);
const importSymbiosisMode = element<HTMLSelectElement>("import-symbiosis-mode");
const confirmImportButton = element<HTMLButtonElement>("confirm-import");
const skipImportDraftButton = element<HTMLButtonElement>("skip-import-draft");
const libraryBrowse = element<HTMLElement>("library-browse");
const libraryDetail = element<HTMLElement>("library-detail");
const librarySearch = element<HTMLInputElement>("library-search");
const libraryList = element<HTMLUListElement>("library-list");
const libraryCount = element<HTMLElement>("library-count");
const libraryEmpty = element<HTMLElement>("library-empty");
const bundledCellsList = element<HTMLElement>("bundled-cells-list");
const bundledCellsStatus = element<HTMLParagraphElement>(
  "bundled-cells-status",
);
const openAcademyButton = element<HTMLButtonElement>("open-academy");
const libraryCurriculum = element<HTMLElement>("library-curriculum");
const curriculumBackButton = element<HTMLButtonElement>("curriculum-back");
const curriculumBreadcrumb = element<HTMLElement>("curriculum-breadcrumb");
const curriculumStepTitle = element<HTMLElement>("curriculum-step-title");
const curriculumStepHint = element<HTMLElement>("curriculum-step-hint");
const curriculumOptions = element<HTMLElement>("curriculum-options");
const curriculumStatus = element<HTMLParagraphElement>("curriculum-status");
const libraryAddButton = element<HTMLButtonElement>("library-add");
const libraryBackButton = element<HTMLButtonElement>("library-back");
const detailTitle = element<HTMLInputElement>("detail-title");
const detailQuestion = element<HTMLTextAreaElement>("detail-question");
const detailConcept = element<HTMLTextAreaElement>("detail-concept");
const detailDomain = element<HTMLInputElement>("detail-domain");
const detailSaveButton = element<HTMLButtonElement>("detail-save");
const detailPublishButton = element<HTMLButtonElement>("detail-publish");
const detailPauseButton = element<HTMLButtonElement>("detail-pause");
const detailDeleteButton = element<HTMLButtonElement>("detail-delete");
const detailStatus = element<HTMLParagraphElement>("detail-status");
const importDescText = element<HTMLElement>("import-desc-text");
const importEntry = element<HTMLElement>("import-entry");
const upgradeUrl = element<HTMLInputElement>("upgrade-url");
const upgradeToken = element<HTMLInputElement>("upgrade-token");
const upgradeStartButton = element<HTMLButtonElement>("upgrade-start");
const upgradeReplaceButton = element<HTMLButtonElement>("upgrade-replace");
const upgradeStatus = element<HTMLParagraphElement>("upgrade-status");
const aiState = element<HTMLElement>("ai-state");
const aiDesc = element<HTMLElement>("ai-desc");
const aiKeyField = element<HTMLElement>("ai-key-field");
const aiKeyInput = element<HTMLInputElement>("ai-key");
const aiModelSelect = element<HTMLSelectElement>("ai-model");
const aiModelCustomField = element<HTMLElement>("ai-model-custom-field");
const aiModelCustomInput = element<HTMLInputElement>("ai-model-custom");
const aiConnectButton = element<HTMLButtonElement>("ai-connect");
const aiChangeKeyButton = element<HTMLButtonElement>("ai-change-key");
const aiGetKeyButton = element<HTMLButtonElement>("ai-get-key");
const aiDisconnectButton = element<HTMLButtonElement>("ai-disconnect");
const aiStatus = element<HTMLParagraphElement>("ai-status");
const endpointsToggle = element<HTMLButtonElement>("endpoints-toggle");
const endpointsPanel = element<HTMLElement>("endpoints-panel");
const endpointsList = element<HTMLUListElement>("endpoints-list");
const endpointsEmpty = element<HTMLElement>("endpoints-empty");
const endpointsStatus = element<HTMLParagraphElement>("endpoints-status");
const endpointAddButton = element<HTMLButtonElement>("endpoint-add");
const endpointForm = element<HTMLElement>("endpoint-form");
const endpointLabelInput = element<HTMLInputElement>("endpoint-label");
const endpointUrlInput = element<HTMLInputElement>("endpoint-url");
const endpointModelInput = element<HTMLInputElement>("endpoint-model");
const endpointKeyInput = element<HTMLInputElement>("endpoint-key");
const endpointCheckButton = element<HTMLButtonElement>("endpoint-check");
const endpointSaveButton = element<HTMLButtonElement>("endpoint-save");
const endpointCancelButton = element<HTMLButtonElement>("endpoint-cancel");
const endpointDeleteButton = element<HTMLButtonElement>("endpoint-delete");
const capabilityInputs: Record<EndpointCapability, HTMLInputElement> = {
  text: element<HTMLInputElement>("cap-text"),
  image: element<HTMLInputElement>("cap-image"),
  embedding: element<HTMLInputElement>("cap-embedding"),
  stt: element<HTMLInputElement>("cap-stt"),
};

/** Sentinel value for free-form OpenRouter model ids outside the short list. */
const AI_MODEL_CUSTOM = "__custom__";

/** Whether a cloud key is already registered (button label / empty-key path). */
let aiConnected = false;

/** Fill the model select; free-form ids land on "Other model…". */
function ensureAiModelOptions(selected?: string | null): void {
  const current = selected ?? selectedModelId();
  aiModelSelect.replaceChildren();
  for (const model of OPENROUTER_RECOMMENDED_MODELS) {
    const option = document.createElement("option");
    option.value = model.id;
    option.textContent = model.label;
    aiModelSelect.appendChild(option);
  }
  const customOption = document.createElement("option");
  customOption.value = AI_MODEL_CUSTOM;
  customOption.textContent = t("ai_model_custom");
  aiModelSelect.appendChild(customOption);

  const onList =
    current &&
    OPENROUTER_RECOMMENDED_MODELS.some((model) => model.id === current);
  if (current && !onList) {
    aiModelSelect.value = AI_MODEL_CUSTOM;
    aiModelCustomInput.value = current;
  } else {
    aiModelSelect.value = current || OPENROUTER_PROVIDER.defaultModel;
    if (onList) aiModelCustomInput.value = "";
  }
  syncAiModelCustomVisibility();
}

function syncAiModelCustomVisibility(): void {
  const custom = aiModelSelect.value === AI_MODEL_CUSTOM;
  aiModelCustomField.hidden = !custom;
}

/** Resolved model id from the select and optional free-form field. */
function selectedModelId(): string {
  if (aiModelSelect.value === AI_MODEL_CUSTOM) {
    return aiModelCustomInput.value.trim();
  }
  return (aiModelSelect.value || OPENROUTER_PROVIDER.defaultModel).trim();
}

ensureAiModelOptions();
aiModelSelect.addEventListener("change", () => {
  syncAiModelCustomVisibility();
  if (aiModelSelect.value === AI_MODEL_CUSTOM) {
    aiModelCustomInput.focus();
  }
});
const reviewProgress = element<HTMLElement>("review-progress");
const reviewProgressFill = element<HTMLElement>("review-progress-fill");
const reviewMeta = element<HTMLElement>("review-meta");
const toggleVoiceButton = element<HTMLButtonElement>("toggle-voice");
const installVoiceDataButton = element<HTMLButtonElement>("install-voice-data");
const reviewQuestion = element<HTMLElement>("review-question");
const reviewQuestionMedia = element<HTMLElement>("review-question-media");
const reviewAnswer = element<HTMLTextAreaElement>("review-answer");
const reviewAnswerField = element<HTMLElement>("review-answer-field");
const reviewFastCheckOptions = element<HTMLElement>(
  "review-fast-check-options",
);
const revealAnswerButton = element<HTMLButtonElement>("reveal-answer");
const revealedAnswer = element<HTMLElement>("revealed-answer");
const expectedAnswer = element<HTMLElement>("expected-answer");
const reviewAnswerMedia = element<HTMLElement>("review-answer-media");
const reviewSource = element<HTMLAnchorElement>("review-source");
wireExternalLink(reviewSource, openUrl);
const evaluationPanel = element<HTMLElement>("evaluation-panel");
const evaluationVerdict = element<HTMLElement>("evaluation-verdict");
const evaluationPoints = element<HTMLElement>("evaluation-points");
const reviewPointsExpected = element<HTMLElement>("review-points-expected");
const evaluationFeedback = element<HTMLElement>("evaluation-feedback");
const evaluationMeta = element<HTMLElement>("evaluation-meta");
const discussionPanel = element<HTMLElement>("discussion-panel");
const discussionTurns = element<HTMLElement>("discussion-turns");
const discussionInput = element<HTMLTextAreaElement>("discussion-input");
const discussionSendButton = element<HTMLButtonElement>("discussion-send");
const discussionStatus = element<HTMLParagraphElement>("discussion-status");
const ratingButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-rating]"),
);
const stopReviewButton = element<HTMLButtonElement>("stop-review");
const reviewStatus = element<HTMLParagraphElement>("review-status");
const reviewChoiceStage = element<HTMLElement>("review-choice-stage");
const reviewChoiceNotice = element<HTMLElement>("review-choice-notice");
const reviewChoiceModel = element<HTMLElement>("review-choice-model");
const reviewChoiceOptions = element<HTMLElement>("review-choice-options");
const reviewChoiceResult = element<HTMLElement>("review-choice-result");
const reviewChoiceStatus = element<HTMLElement>("review-choice-status");
const reviewChoiceContrast = element<HTMLElement>("review-choice-contrast");
const reviewChoiceAsk = element<HTMLButtonElement>("review-choice-ask");
const reviewChoiceDispute = element<HTMLButtonElement>(
  "review-choice-dispute",
);
const reviewChoiceNext = element<HTMLButtonElement>("review-choice-next");
const reviewChoiceNextBottom = element<HTMLButtonElement>(
  "review-choice-next-bottom",
);
const reviewHowWell = element<HTMLElement>("review-how-well");
const reviewRatings = element<HTMLElement>("review-ratings");

const SAFE_REVIEW_MEDIA_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/mp4",
]);
let reviewMediaRequest = 0;
let reviewMediaUrls: string[] = [];
/** Images inside the card text, by asset hash (ADR 2026-10-14b, D5). */
let reviewInlineImages = new Map<string, string>();
const reviewImages = {
  imageSource: (hash: string) => reviewInlineImages.get(hash) ?? null,
};

function clearReviewMedia(): void {
  reviewQuestionMedia.replaceChildren();
  reviewAnswerMedia.replaceChildren();
  for (const url of reviewMediaUrls) URL.revokeObjectURL(url);
  reviewMediaUrls = [];
  reviewInlineImages = new Map();
}

/** A blob URL for media bytes, revoked with the next card's media. */
function mediaUrl(media: TokenMedia): string {
  const bytes = new Uint8Array(media.data.byteLength);
  bytes.set(media.data);
  const url = URL.createObjectURL(
    new Blob([bytes.buffer], { type: media.mimeType }),
  );
  reviewMediaUrls.push(url);
  return url;
}

function appendMobileMedia(container: HTMLElement, media: TokenMedia): void {
  if (!SAFE_REVIEW_MEDIA_TYPES.has(media.mimeType)) return;
  const url = mediaUrl(media);
  if (media.kind === "audio") {
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "metadata";
    audio.src = url;
    container.appendChild(audio);
    return;
  }
  const frame = document.createElement("div");
  frame.className = "review-media-frame";
  const image = document.createElement("img");
  image.src = url;
  image.alt = media.altText || media.originalName;
  frame.appendChild(image);
  for (const shape of media.occlusions) {
    const mask = document.createElement("span");
    mask.className = "review-media-occlusion";
    mask.style.left = `${shape.left * 100}%`;
    mask.style.top = `${shape.top * 100}%`;
    mask.style.width = `${shape.width * 100}%`;
    mask.style.height = `${shape.height * 100}%`;
    if (shape.shape === "ellipse") mask.style.borderRadius = "50%";
    frame.appendChild(mask);
  }
  container.appendChild(frame);
}

/** Question and revealed answer again, once the card's images are loaded. */
function renderReviewCardText(): void {
  const item = reviewSession.currentItem;
  const prompt = reviewSession.currentPrompt;
  if (!item || !prompt) return;
  renderQuestionWithTopic(
    reviewQuestion,
    cardTopic(item),
    prompt.question,
    prompt.question === item.question ? item.questionSegments : null,
    reviewImages,
  );
  void renderCardText(
    expectedAnswer,
    item.conceptSegments,
    prompt.concept,
    reviewImages,
  );
}

async function renderMobileReviewMedia(tokenId: string): Promise<void> {
  const request = ++reviewMediaRequest;
  clearReviewMedia();
  try {
    const media = await getTokenMedia(db, tokenId);
    if (
      request !== reviewMediaRequest ||
      reviewSession.currentItem?.tokenId !== tokenId
    ) {
      return;
    }
    // An image inside the card text is drawn there, not in the strip.
    for (const side of ["question", "answer"] as const) {
      for (const item of attachedMedia(media, side)) {
        appendMobileMedia(
          side === "question" ? reviewQuestionMedia : reviewAnswerMedia,
          item,
        );
      }
    }
    for (const item of media) {
      if (
        item.placement !== "inline" ||
        item.kind !== "image" ||
        !SAFE_REVIEW_MEDIA_TYPES.has(item.mimeType) ||
        reviewInlineImages.has(item.assetHash)
      ) {
        continue;
      }
      reviewInlineImages.set(item.assetHash, mediaUrl(item));
    }
    // The text was drawn before the images loaded: draw it again with them.
    if (reviewInlineImages.size > 0) renderReviewCardText();
  } catch {
    // Text remains a complete, offline fallback if a legacy media row is bad.
  }
}
const cardManageButton = element<HTMLButtonElement>("card-manage");
const cardManageMenu = element<HTMLElement>("card-manage-menu");
const cardEditItem = element<HTMLButtonElement>("card-edit");
const cardTranslateItem = element<HTMLButtonElement>("card-translate");
const cardDeleteItem = element<HTMLButtonElement>("card-delete");
const cardEditPanel = element<HTMLElement>("card-edit-panel");
const cardEditQuestion = element<HTMLTextAreaElement>("card-edit-question");
const cardEditConcept = element<HTMLTextAreaElement>("card-edit-concept");
const cardEditSaveButton = element<HTMLButtonElement>("card-edit-save");
const cardEditCancelButton = element<HTMLButtonElement>("card-edit-cancel");
const cardEditStatus = element<HTMLParagraphElement>("card-edit-status");
const sessionSummaryText = element<HTMLElement>("session-summary-text");
const backToQueueButton = element<HTMLButtonElement>("back-to-queue");
const resyncButton = element<HTMLButtonElement>("resync");
const repairButton = element<HTMLButtonElement>("repair");
const reminderEnabled = element<HTMLInputElement>("reminder-enabled");
const reminderTime = element<HTMLInputElement>("reminder-time");
const reminderStatus = element<HTMLParagraphElement>("reminder-status");
const localAiRows = element<HTMLElement>("local-ai-rows");
const localAiPrepare = element<HTMLButtonElement>("local-ai-prepare");
const localAiStatus = element<HTMLParagraphElement>("local-ai-status");
const localAiModels = element<HTMLElement>("local-ai-models");
const settingsView = element<HTMLElement>("settings-view");
const settingsModeSwitcher = element<HTMLElement>(
  "mobile-settings-mode-switcher",
);
const settingsModeSimple = element<HTMLButtonElement>(
  "mobile-settings-mode-simple",
);
const settingsModeAdvanced = element<HTMLButtonElement>(
  "mobile-settings-mode-advanced",
);
const settingsModeDescription = element<HTMLParagraphElement>(
  "mobile-settings-mode-description",
);
const studyLearningMode = element<HTMLSelectElement>("study-learning-mode");
const studyVoiceRevealTimeout = element<HTMLInputElement>(
  "study-voice-reveal-timeout",
);
const studyLearningSave = element<HTMLButtonElement>("study-learning-save");
const studyLearningStatus = element<HTMLParagraphElement>(
  "study-learning-status",
);
const studyAutoRecallFlashRow = element<HTMLElement>(
  "study-auto-recall-flash-row",
);
const studyAutoRecallFlash = element<HTMLInputElement>(
  "study-auto-recall-flash",
);
const studyDerivedChoiceOptions = element<HTMLInputElement>(
  "study-derived-choice-options",
);
const reviewModeFlash = element<HTMLButtonElement>("review-mode-flash");
const reviewModeChoice = element<HTMLButtonElement>("review-mode-choice");
const reviewModeFeedback = element<HTMLButtonElement>("review-mode-feedback");
const reviewModeAuto = element<HTMLButtonElement>("review-mode-auto");
const reviewModeButtons = [
  reviewModeFlash,
  reviewModeChoice,
  reviewModeFeedback,
  reviewModeAuto,
];
const reviewModeSwitcher = element<HTMLElement>("review-mode-switcher");
const studyWorkloadPreset = element<HTMLSelectElement>("study-workload-preset");
const studyMaxNew = element<HTMLInputElement>("study-max-new");
const studyMaxReviews = element<HTMLInputElement>("study-max-reviews");
const studyBuryNew = element<HTMLInputElement>("study-bury-new");
const studyBuryReview = element<HTMLInputElement>("study-bury-review");
const studyWorkloadSave = element<HTMLButtonElement>("study-workload-save");
const studyUnbury = element<HTMLButtonElement>("study-unbury");
const studyWorkloadStatus = element<HTMLParagraphElement>(
  "study-workload-status",
);
const updateVersion = element<HTMLElement>("update-version");
const updateStatus = element<HTMLParagraphElement>("update-status");
const checkUpdateButton = element<HTMLButtonElement>("check-update");
const installUpdateButton = element<HTMLButtonElement>("install-update");
const voiceControls = element<HTMLElement>("voice-controls");
const voiceSettings = element<HTMLElement>("voice-settings");
const voiceEngineSelect = element<HTMLSelectElement>("voice-engine");
const voiceEngineStatus = element<HTMLParagraphElement>("voice-engine-status");
const updateControls = element<HTMLElement>("update-controls");
const updateUnavailable = element<HTMLElement>("update-unavailable");

interface PlatformFeatures {
  voice: boolean;
  /** Whether a started voice session outlives the app leaving the foreground. */
  voiceSurvivesBackground: boolean;
  inAppUpdate: boolean;
  onDeviceEvaluation: boolean;
}

/**
 * Voice, in-app update and on-device evaluation are Android-only, but their
 * stubs answer on iOS too — an answering stub is not a feature. Offering them
 * anyway is what made the iPad report a denied microphone permission for a
 * subsystem that simply is not there. Defaults stay optimistic so an older
 * shell without the command behaves as before.
 */
let platformFeatures: PlatformFeatures = {
  voice: true,
  voiceSurvivesBackground: true,
  inAppUpdate: true,
  onDeviceEvaluation: true,
};

async function applyPlatformFeatures(): Promise<void> {
  try {
    platformFeatures = await invoke<PlatformFeatures>("platform_features");
  } catch {
    return;
  }
  voiceControls.hidden = !platformFeatures.voice;
  voiceSettings.hidden = !platformFeatures.voice;
  updateControls.hidden = !platformFeatures.inAppUpdate;
  updateUnavailable.hidden = platformFeatures.inAppUpdate;
}

let currentPairing: ZamPairPayloadV1 | null = null;
/**
 * The learner this session belongs to, in both device modes: taken from the
 * pairing payload when paired, and from the local library's `user.id` when
 * the app runs on its own (ADR 2026-08-08). Null means nothing is loaded.
 */
let currentUserId: string | null = null;
let reminderConfig: ReminderConfig = parseReminderConfig(
  localStorage.getItem(REMINDER_STORAGE_KEY),
);
const reminderNotes = createReminderNotes({
  storage: localStorage,
  words: { t, tf },
  learner: () => currentUserId,
  dueCards: async (userId) =>
    dueCards(await buildReviewQueue(db, { userId, onePerAtom: true })),
  send: ({ text, badge }) => invoke("reminder_update", { text, badge }),
});
let currentImportDraft: MobileTokenDraft | null = null;
let multiDraftController: MultiDraftController<MobileTokenDraft> | null = null;
let takingSharedImport = false;
let pendingUpdate: MobileUpdateInfo | null = null;
let currentEvaluation: MobileEvaluationResult | null = null;
const discussion = createDiscussionState();
const PENDING_IMPORT_STORAGE_KEY = "zam.mobile-pending-import.v1";

/** Device-local, read on demand so a Settings change applies to the next card. */
function storedAiPreferences() {
  return parseStoredAiPreferences(
    localStorage.getItem(AI_TIER_PREFERENCE_STORAGE_KEY),
  );
}

const evaluationPorts = {
  checkOnDeviceStatus: () =>
    invoke<OnDeviceLlmStatus>("on_device_llm_check_status"),
  generateOnDevice: async (prompt: string) =>
    invoke<OnDeviceLlmGenerateResult>("on_device_llm_generate", {
      prompt,
      // Gemini Nano Prompt API caps output tokens at 256.
      maxOutputTokens: 256,
      temperature: 0.2,
    }),
};

interface SharedImportPayload {
  content: string;
  mimeType?: string | null;
}

interface VoicePermissionState {
  microphone?: string;
}

interface VoiceRecognitionResult {
  transcript: string;
}

async function ensureMicrophonePermission(): Promise<void> {
  let permission = await invoke<VoicePermissionState>(
    "voice_check_permissions",
  );
  if (permission.microphone !== "granted") {
    try {
      permission = await invoke<VoicePermissionState>(
        "voice_request_permissions",
      );
    } catch (error) {
      throw new Error(
        `${t("mic_denied")} (${error instanceof Error ? error.message : String(error)})`,
      );
    }
  }
  if (permission.microphone !== "granted") {
    // Show the same recovery affordance as the camera-denied path.
    installVoiceDataButton.hidden = true;
    try {
      await invoke("voice_open_app_settings");
    } catch {
      // Settings open is best-effort; the status line still explains the fix.
    }
    throw new Error(t("mic_denied"));
  }
}

const voiceNative: MobileVoiceNative = {
  async start(locale: VoiceLocale): Promise<void> {
    await ensureMicrophonePermission();
    await invoke("voice_start", { locale });
  },
  async stop(): Promise<void> {
    await invoke("voice_stop");
  },
  async speak(text: string, locale: VoiceLocale): Promise<void> {
    await invoke("voice_speak", { text, locale });
  },
  async listen(locale: VoiceLocale): Promise<string> {
    const result = await invoke<VoiceRecognitionResult>("voice_listen", {
      locale,
    });
    return result.transcript;
  },
  capture: (locale: VoiceLocale) =>
    invoke<{ audioBase64: string; mime: string }>("voice_capture", { locale }),
  play: async (audioBase64: string, mime: string): Promise<void> => {
    await invoke("voice_play", { audioBase64, mime });
  },
};

/** The learner's engine preference; machine-local, like every device setting. */
let voicePreference: VoiceEnginePreference = readStoredVoicePreference(
  localStorage.getItem(VOICE_PREFERENCE_STORAGE_KEY),
);
/** What the device reports for the language last probed, and for which one. */
let voiceDeviceCapabilities: MobileVoiceCapabilities | null = null;
let voiceCapabilitiesLocale: VoiceLocale | null = null;

/**
 * Resolve the preference against what this device and this pairing can serve.
 *
 * Read fresh on every utterance rather than captured once: changing the
 * preference in Settings then takes effect on the next sentence instead of
 * needing the session restarted. Until the device has been probed, both local
 * tiers are assumed present — the optimistic default the companion has always
 * used, so an older shell without the command behaves as before.
 */
function currentVoicePlan(): VoiceEnginePlan {
  return resolveVoiceEnginePlan(
    voicePreference,
    buildMobileAvailability(
      voiceDeviceCapabilities ?? { sttLocal: true, ttsLocal: true },
      cloudSpeechAvailability(cloudEndpoints),
    ),
  );
}

const voicePort: VoicePort = createMobileTieredVoicePort(
  currentVoicePlan,
  voiceNative,
  {
    transcribe: (audioBase64, mime, locale) => {
      const endpoint = cloudEndpoints.stt;
      if (!endpoint) throw new Error(t("voice_no_cloud_stt"));
      return transcribeViaCloud(endpoint, { audioBase64, mime, locale });
    },
    synthesize: (text, locale) => {
      const endpoint = cloudEndpoints.tts;
      if (!endpoint) throw new Error(t("voice_no_cloud_tts"));
      return synthesizeViaCloud(endpoint, { text, locale });
    },
  },
  (capability, message) => {
    setReviewStatus(
      tf(
        capability === "tts"
          ? "voice_cloud_tts_failed"
          : "voice_cloud_stt_failed",
        { message },
      ),
      true,
    );
  },
);

function playEarcon(kind: "cue" | "reveal" | "rate"): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const close = (): void => {
      void ctx.close().catch(() => undefined);
    };
    osc.addEventListener("ended", close, { once: true });
    window.setTimeout(close, 250);
    const now = ctx.currentTime;
    if (kind === "cue") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (kind === "reveal") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (kind === "rate") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  } catch {
    // AudioContext blocked or not supported
  }
}

voicePort.playTone = async (kind) => {
  playEarcon(kind);
};

let currentLearningSettings: StudyLearningSettings = {
  ...DEFAULT_STUDY_LEARNING_SETTINGS,
};
let learningSettingsEpoch = 0;
let learningSettingsMutationQueue: Promise<void> = Promise.resolve();
let learningSettingsMutationsPending = 0;

function updateStudyLearningSettings(
  userId: string,
  input: UpdateStudyLearningInput,
  fallbackLearningMode: StudyLearningMode,
): Promise<StudyLearningSettings> {
  const update = learningSettingsMutationQueue.then(() =>
    setStudyLearningSettings(db, userId, input, { fallbackLearningMode }),
  );
  learningSettingsMutationQueue = update.then(
    () => undefined,
    () => undefined,
  );
  return update;
}

const voiceController = new HandsFreeReviewController(voicePort, {
  currentCard: () => {
    const prompt = reviewSession.currentPrompt;
    if (!prompt) return null;
    // Formulas are read by their speech (ADR 2026-10-14b, Decision 4).
    const item = reviewSession.currentItem;
    return {
      question:
        item?.spokenQuestion && prompt.question === item.question
          ? item.spokenQuestion
          : prompt.question,
      expectedAnswer: item?.spokenConcept ?? prompt.concept,
      revealed: reviewSession.revealed,
      draftAnswer: reviewSession.draftAnswer,
    };
  },
  captureAnswer: (transcript) => {
    reviewSession.updateDraftAnswer(transcript);
    reviewAnswer.value = transcript;
  },
  revealAnswer: () => {
    reviewSession.reveal({
      allowEmpty: voiceLoopMode() === "flash",
    });
    renderCurrentReview(t("voice_answer_recognized"));
  },
  evaluateAnswer: async () => {
    if (voiceLoopMode() === "flash") return null;
    const result = await runSmartEvaluation();
    if (!result) return null;
    return {
      speech: evaluationSpeech(result.evaluation, getLocale()),
      completeness: evaluationCompleteness(result.evaluation).kind,
    };
  },
  rate: (rating) => rateCurrentReview(rating),
  setStatus: (message, isError) => setReviewStatus(message, isError),
});

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function applySettingsViewMode(mode: SettingsViewMode): void {
  settingsViewMode = mode;
  settingsView.dataset.settingsMode = mode;
  const simple = mode === "simple";
  settingsModeSimple.classList.toggle("active", simple);
  settingsModeSimple.setAttribute("aria-checked", String(simple));
  settingsModeAdvanced.classList.toggle("active", !simple);
  settingsModeAdvanced.setAttribute("aria-checked", String(!simple));
  syncRadioGroupTabStops(settingsModeSwitcher);
  const descriptionKey = simple
    ? "settings_mode_simple_help"
    : "settings_mode_advanced_help";
  settingsModeDescription.dataset.i18n = descriptionKey;
  settingsModeDescription.textContent = t(descriptionKey);
}

function chooseSettingsViewMode(mode: SettingsViewMode): void {
  try {
    localStorage.setItem(SETTINGS_VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // A presentation preference is optional; keep it for this app run.
  }
  applySettingsViewMode(mode);
  if (mode === "advanced") {
    renderVoiceSettings();
    void refreshLocalAi();
    void renderLocalAiModels();
  }
}

/** Switch the UI locale (from the paired settings, else the device) and repaint. */
function applyLocale(source: string | null | undefined): void {
  setLocale(resolveLocale(source));
  void reminderNotes.translate();
  applyStaticTranslations();
  applySettingsViewMode(settingsViewMode);
  habits.repaint();
}

/**
 * Language the learner reads in, used for the UI and — the reason it has to be
 * right — for the language the model writes its evaluation in.
 *
 * `system.locale` in the database is the authority: it is a learner setting
 * that travels with the database and is edited on the desktop. The pairing
 * payload carries a snapshot of it so the first paint is not blank, and the
 * device locale is the last resort.
 *
 * Kept as the raw string, not the narrowed UI `Locale`: the interface ships
 * de/en, while the model can answer in any supported language.
 */
let learnerLocale: string | null | undefined;

async function refreshLearnerLocaleFromDb(): Promise<void> {
  try {
    const stored = await getSetting(db, "system.locale");
    if (stored) {
      learnerLocale = stored;
      applyLocale(stored);
      if (currentUserId) void habits.refresh();
    }
  } catch {
    // Database not open yet, or offline. The pairing snapshot stays in effect.
  }
}

/**
 * Cloud models this device can call, loaded from the learner database
 * (ADR 2026-07-23). Refreshed whenever the database is, so a model changed on
 * the desktop reaches the phone without re-pairing.
 */
let cloudEndpoints: Record<"text" | "stt" | "tts", ZamPairLlmEndpoint | null> =
  { text: null, stt: null, tts: null };

async function refreshCloudEndpointsFromDb(): Promise<void> {
  try {
    // Quiet upgrade of ZAM defaults that no longer work (MiMo as default chat,
    // the retired qwen3-embedding-0.6b). Only rewrites models ZAM itself once
    // chose — never a hand-picked model.
    await migrateStaleCloudDefaults(db);
    const [text, stt, tts] = await Promise.all([
      resolveMobileCloudChain(db, "text"),
      resolveMobileCloudChain(db, "stt"),
      resolveMobileCloudChain(db, "tts"),
    ]);
    cloudEndpoints = { text, stt, tts };
  } catch {
    // Offline or not yet paired. Whatever was resolved last stays in effect;
    // the evaluation path falls back to self-rating on its own.
  }
}

/**
 * The recall endpoint chain.
 *
 * The database is the source. A payload from 0.24–0.25 still carries an
 * embedded recall endpoint, and it is honoured while the paired desktop has not
 * been upgraded yet — otherwise upgrading the phone first would silently take
 * evaluation away.
 */
function recallEndpoint(): ZamPairLlmEndpoint | null {
  return cloudEndpoints.text ?? currentPairing?.llm?.recall ?? null;
}

function setPairingStatus(text: string, isError = false): void {
  pairingStatus.textContent = text;
  pairingStatus.classList.toggle("error", isError);
}

function setStatus(text: string, isError = false): void {
  statusLine.textContent = text;
  statusLine.classList.toggle("error", isError);
}

function showPairing(canCancel: boolean): void {
  nav.showRoot("pairing");
  cancelPairingButton.hidden = !canCancel;
  cameraSettingsButton.hidden = true;
  // Re-pairing gets an instruction; a first run does not. Arriving here from
  // the welcome screen, a line telling a learner to go find a QR code would
  // contradict the choice they just made.
  setPairingStatus(canCancel ? t("pairing_hint_keep") : "");
}

function showApp(payload: ZamPairPayloadV1): void {
  // Paint from the pairing snapshot at once, then correct from the database.
  learnerLocale = payload.settings?.locale ?? navigator.language;
  applyLocale(learnerLocale);
  void refreshLearnerLocaleFromDb();
  void refreshCloudEndpointsFromDb();
  resyncButton.hidden = false;
  learner.hidden = false;
  learner.textContent = payload.learner.userId;
  nav.showTab("learn");
}

function showDashboard(): void {
  nav.showTab("learn");
}

/**
 * Review takes the whole screen and drops the tab bar: nothing should invite
 * the learner away mid-card, and the four ratings want the space the bar
 * would otherwise occupy.
 */
function showReview(): void {
  nav.showRoot("review");
}

function showSessionSummary(): void {
  nav.showSummary();
}

function showImport(): void {
  nav.showTab("library");
}

function showStats(): void {
  nav.showTab("progress");
}

function showSettings(): void {
  nav.showTab("settings");
}

/**
 * The platform this build runs on, for the capability matrix.
 *
 * `onDeviceEvaluation` is the Rust shell's own android check, so it answers
 * the same question without a second detection path that could disagree.
 */
function aiPlatform(): AiPlatform {
  return platformFeatures.onDeviceEvaluation ? "android" : "ios";
}

let localAiDeviceStatus: string | null = null;

function localAiStateText(row: AiSettingsRow): string {
  return row.deviceState === "unsupported"
    ? t("local_ai_state_unsupported")
    : tf("local_ai_state", { state: t(`local_ai_status_${row.deviceState}`) });
}

function renderLocalAiRows(): void {
  const rows = buildAiSettingsRows(
    aiPlatform(),
    storedAiPreferences(),
    localAiDeviceStatus,
  );
  localAiRows.replaceChildren();
  for (const row of rows) {
    const label = document.createElement("label");
    label.className = "field";
    const name = document.createElement("span");
    name.textContent = t(`local_ai_capability_${row.capability}`);
    label.appendChild(name);

    if (!row.configurable) {
      // No control at all: a select that cannot change the outcome would be
      // a promise this device cannot keep.
      const state = document.createElement("span");
      state.className = "t-secondary";
      state.textContent = localAiStateText(row);
      label.appendChild(state);
      localAiRows.appendChild(label);
      continue;
    }

    const select = document.createElement("select");
    for (const preference of AI_TIER_PREFERENCES) {
      const option = document.createElement("option");
      option.value = preference;
      option.textContent = t(`local_ai_pref_${preference.replace(/-/g, "_")}`);
      select.appendChild(option);
    }
    select.value = row.preference;
    select.addEventListener("change", () => {
      void saveAiPreference(row.capability, select.value as AiTierPreference);
    });
    label.appendChild(select);
    localAiRows.appendChild(label);

    const state = document.createElement("p");
    state.className = "status";
    state.textContent = localAiStateText(row);
    localAiRows.appendChild(state);
  }
  localAiPrepare.hidden = !rows.some((row) => row.canPrepare);
}

function saveAiPreference(
  capability: AiCapability,
  preference: AiTierPreference,
): void {
  const next = { ...storedAiPreferences(), [capability]: preference };
  localStorage.setItem(
    AI_TIER_PREFERENCE_STORAGE_KEY,
    serializeAiPreferences(next),
  );
  localAiStatus.textContent = t("local_ai_saved");
  renderLocalAiRows();
}

/**
 * Read the device model's state for the Settings rows.
 *
 * This is the command that existed and was never called; asking here is what
 * lets the section say "downloadable" instead of the learner discovering it
 * mid-review.
 */
async function refreshLocalAi(): Promise<void> {
  if (!platformFeatures.onDeviceEvaluation) {
    localAiDeviceStatus = null;
    renderLocalAiRows();
    return;
  }
  try {
    const status = await invoke<OnDeviceLlmStatus>(
      "on_device_llm_check_status",
    );
    localAiDeviceStatus = status.status;
  } catch (error) {
    localAiDeviceStatus = null;
    localAiStatus.textContent = tf("local_ai_status_failed", {
      error: errorMessage(error),
    });
  }
  renderLocalAiRows();
}

/**
 * Explain which stored models this device can use for evaluation, and why the
 * others are out — the diagnosis a learner had to ask for by hand.
 */
async function renderLocalAiModels(): Promise<void> {
  localAiModels.replaceChildren();
  if (!currentUserId) return;
  let diagnosis: Awaited<ReturnType<typeof diagnoseMobileCloudCapability>>;
  try {
    diagnosis = await diagnoseMobileCloudCapability(db, "text");
  } catch {
    return;
  }

  const heading = document.createElement("p");
  heading.className = "t-secondary";
  heading.textContent =
    diagnosis.length === 0
      ? t("local_ai_models_none")
      : diagnosis.some((row) => row.usable)
        ? t("local_ai_models_some")
        : t("local_ai_models_unusable");
  localAiModels.appendChild(heading);

  for (const row of diagnosis) {
    const line = document.createElement("p");
    line.className = "status";
    line.textContent = row.usable
      ? tf("local_ai_model_usable", { model: row.label })
      : tf("local_ai_model_excluded", {
          model: row.label,
          reason: t(`local_ai_exclusion_${row.exclusion?.replace(/-/g, "_")}`),
        });
    localAiModels.appendChild(line);
  }
}

async function prepareLocalAi(): Promise<void> {
  localAiPrepare.disabled = true;
  localAiStatus.textContent = t("local_ai_preparing");
  try {
    await invoke("on_device_llm_ensure_ready");
    localAiStatus.textContent = t("local_ai_prepared");
  } catch (error) {
    localAiStatus.textContent = tf("local_ai_status_failed", {
      error: errorMessage(error),
    });
  } finally {
    localAiPrepare.disabled = false;
    await refreshLocalAi();
  }
}

function renderReviewModeSwitcher(mode: StudyLearningMode): void {
  // The variation mode is an AI mode; the switcher shows it as "AI".
  const shown = mode === "answer_variation" ? "answer_feedback" : mode;
  for (const button of reviewModeButtons) {
    const active = button.dataset.mode === shown;
    button.classList.toggle("active", active);
    button.setAttribute("aria-checked", String(active));
  }
  syncRadioGroupTabStops(reviewModeSwitcher);
}

function renderStudyLearningSettings(settings: StudyLearningSettings): void {
  studyLearningMode.value = settings.learningMode;
  studyVoiceRevealTimeout.value = String(settings.voiceRevealTimeoutSec);
  studyAutoRecallFlash.checked = settings.autoRecallPin === "flash";
  studyDerivedChoiceOptions.checked = settings.derivedChoiceOptions;
  syncAutoRecallPinVisibility();
  renderReviewModeSwitcher(settings.learningMode);
}

/** The pin only means something while Auto is selected. */
function syncAutoRecallPinVisibility(): void {
  studyAutoRecallFlashRow.hidden = studyLearningMode.value !== "auto";
}

async function refreshStudyLearningSettings(): Promise<void> {
  if (!currentUserId) return;
  if (learningSettingsMutationsPending > 0) return;
  const epoch = learningSettingsEpoch;
  const requestedUserId = currentUserId;
  try {
    await learningSettingsMutationQueue;
    if (
      epoch !== learningSettingsEpoch ||
      learningSettingsMutationsPending > 0 ||
      requestedUserId !== currentUserId
    ) {
      return;
    }
    const fallbackLearningMode = await defaultStudyLearningMode();
    const settings = await getStudyLearningSettings(db, requestedUserId, {
      fallbackLearningMode,
    });
    if (
      epoch !== learningSettingsEpoch ||
      learningSettingsMutationsPending > 0 ||
      requestedUserId !== currentUserId
    ) {
      return;
    }
    currentLearningSettings = settings;
    renderStudyLearningSettings(currentLearningSettings);
    // A previous restore may have loaded a snapshot but not its completed
    // steps. Let restoreReviewSession verify the current card before rendering.
    if (reviewSession.active && !remoteStartupIncomplete) renderCurrentReview();
  } catch (error) {
    if (
      epoch !== learningSettingsEpoch ||
      learningSettingsMutationsPending > 0 ||
      requestedUserId !== currentUserId
    ) {
      return;
    }
    studyLearningStatus.textContent = tf("study_learning_failed", {
      error: errorMessage(error),
    });
  }
}

async function saveStudyLearningSettings(): Promise<void> {
  if (!currentUserId) return;
  const epoch = ++learningSettingsEpoch;
  const requestedUserId = currentUserId;
  learningSettingsMutationsPending += 1;
  studyLearningSave.disabled = true;
  studyLearningStatus.textContent = "";
  try {
    const learningMode = studyLearningMode.value as StudyLearningMode;
    const voiceRevealTimeoutSec = Math.max(
      5,
      Math.min(60, Number.parseInt(studyVoiceRevealTimeout.value, 10) || 20),
    );
    studyVoiceRevealTimeout.value = String(voiceRevealTimeoutSec);
    const fallbackLearningMode = await defaultStudyLearningMode();
    if (epoch !== learningSettingsEpoch || requestedUserId !== currentUserId) {
      return;
    }
    const settings = await updateStudyLearningSettings(
      requestedUserId,
      {
        learningMode,
        voiceRevealTimeoutSec,
        autoRecallPin: studyAutoRecallFlash.checked ? "flash" : null,
        derivedChoiceOptions: studyDerivedChoiceOptions.checked,
      },
      fallbackLearningMode,
    );
    if (epoch !== learningSettingsEpoch || requestedUserId !== currentUserId) {
      return;
    }
    currentLearningSettings = settings;
    renderStudyLearningSettings(currentLearningSettings);
    studyLearningStatus.textContent = t("study_learning_saved");
    if (reviewSession.active && !remoteStartupIncomplete) {
      renderCurrentReview();
    }
  } catch (error) {
    if (epoch !== learningSettingsEpoch || requestedUserId !== currentUserId) {
      return;
    }
    studyLearningStatus.textContent = tf("study_learning_failed", {
      error: errorMessage(error),
    });
  } finally {
    learningSettingsMutationsPending -= 1;
    studyLearningSave.disabled = false;
  }
}

async function switchReviewMode(mode: StudyLearningMode): Promise<void> {
  if (
    !currentUserId ||
    mode === currentLearningSettings.learningMode ||
    learningSettingsMutationsPending > 0
  ) {
    return;
  }
  const epoch = ++learningSettingsEpoch;
  const requestedUserId = currentUserId;
  learningSettingsMutationsPending += 1;
  const previous = { ...currentLearningSettings };
  reviewModeSwitcher.setAttribute("aria-busy", "true");
  for (const button of reviewModeButtons) button.disabled = true;
  try {
    await pauseVoiceMode();
    const fallbackLearningMode = await defaultStudyLearningMode();
    if (epoch !== learningSettingsEpoch || requestedUserId !== currentUserId) {
      return;
    }
    const settings = await updateStudyLearningSettings(
      requestedUserId,
      { learningMode: mode },
      fallbackLearningMode,
    );
    if (epoch !== learningSettingsEpoch || requestedUserId !== currentUserId) {
      return;
    }
    currentLearningSettings = settings;
    renderStudyLearningSettings(currentLearningSettings);
    if (reviewSession.active) renderCurrentReview();
  } catch (error) {
    if (epoch !== learningSettingsEpoch || requestedUserId !== currentUserId) {
      return;
    }
    currentLearningSettings = previous;
    renderStudyLearningSettings(previous);
    if (reviewSession.active) renderCurrentReview();
    setReviewStatus(
      tf("study_learning_failed", { error: errorMessage(error) }),
      true,
    );
  } finally {
    learningSettingsMutationsPending -= 1;
    reviewModeSwitcher.removeAttribute("aria-busy");
    for (const button of reviewModeButtons) button.disabled = false;
    // The re-enable is the moment the group can hold focus again, so the tab
    // stop and any focus the save cycle took are restored here, not earlier.
    syncRadioGroupTabStops(reviewModeSwitcher);
  }
}

async function defaultStudyLearningMode(): Promise<StudyLearningMode> {
  try {
    return (await resolveMobileCloudChain(db, "text"))
      ? "answer_feedback"
      : "flash";
  } catch {
    return "flash";
  }
}

function renderStudyWorkload(settings: StudyWorkloadSettings): void {
  studyWorkloadPreset.value = settings.preset;
  studyMaxNew.value = String(settings.maxNew);
  studyMaxReviews.value = String(settings.maxReviews);
  studyBuryNew.checked = settings.buryNewSiblings;
  studyBuryReview.checked = settings.buryReviewSiblings;
}

async function refreshStudyWorkload(): Promise<void> {
  if (!currentUserId) return;
  try {
    renderStudyWorkload(await getStudyWorkloadSettings(db, currentUserId));
  } catch (error) {
    studyWorkloadStatus.textContent = tf("study_workload_failed", {
      error: errorMessage(error),
    });
  }
}

async function saveStudyWorkload(): Promise<void> {
  if (!currentUserId) return;
  studyWorkloadSave.disabled = true;
  studyWorkloadStatus.textContent = "";
  try {
    const rawPreset = studyWorkloadPreset.value as StudyWorkloadPreset;
    const isKnownPreset = rawPreset in STUDY_WORKLOAD_PRESETS;
    const presetDefault = isKnownPreset
      ? STUDY_WORKLOAD_PRESETS[rawPreset as Exclude<StudyWorkloadPreset, "custom">]
      : null;
    const isCustom =
      rawPreset === "custom" ||
      (presetDefault !== null &&
        (Number(studyMaxNew.value) !== presetDefault.maxNew ||
          Number(studyMaxReviews.value) !== presetDefault.maxReviews ||
          studyBuryNew.checked !== presetDefault.buryNewSiblings ||
          studyBuryReview.checked !== presetDefault.buryReviewSiblings));
    const preset = isCustom ? "custom" : rawPreset;
    const settings = await setStudyWorkloadSettings(
      db,
      currentUserId,
      isCustom
        ? {
            preset,
            maxNew: Number(studyMaxNew.value),
            maxReviews: Number(studyMaxReviews.value),
            buryNewSiblings: studyBuryNew.checked,
            buryReviewSiblings: studyBuryReview.checked,
          }
        : { preset },
    );
    renderStudyWorkload(settings);
    studyWorkloadStatus.textContent = t("study_workload_saved");
    await refresh(currentUserId);
  } catch (error) {
    studyWorkloadStatus.textContent = tf("study_workload_failed", {
      error: errorMessage(error),
    });
  } finally {
    studyWorkloadSave.disabled = false;
  }
}

function setImportStatus(text: string, isError = false): void {
  importStatus.textContent = text;
  importStatus.classList.toggle("error", isError);
}

function commaList(value: string): string[] | undefined {
  const entries = [
    ...new Set(
      value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean),
    ),
  ];
  return entries.length ? entries : undefined;
}

function updateMultiDraftChrome(): void {
  if (!multiDraftController || multiDraftController.isDone()) {
    importDraftProgress.hidden = true;
    importDraftProgress.textContent = "";
    skipImportDraftButton.hidden = true;
    confirmImportButton.textContent = t("save_token");
    return;
  }
  const { current, total } = multiDraftController.progress();
  importDraftProgress.hidden = false;
  importDraftProgress.textContent = tf("import_draft_progress", {
    current,
    total,
  });
  skipImportDraftButton.hidden = false;
  confirmImportButton.textContent =
    total > 1 ? t("import_save_next") : t("save_token");
}

function renderImportDraft(draft: MobileTokenDraft, message?: string): void {
  // `showImport` triggers the library tab listener, which resets its child
  // view to browse. Select the add view afterwards so curriculum/photo batch
  // previews stay visible instead of flashing and disappearing.
  showImport();
  showLibraryMode("add");
  currentImportDraft = draft;
  importSlug.value = draft.slug;
  importTitle.value = draft.title ?? "";
  importConcept.value = draft.concept;
  importDomain.value = draft.domain;
  importBloom.value = String(draft.bloomLevel);
  importQuestion.value = draft.question ?? "";
  importContext.value = draft.context ?? "";
  importSourceLink.value = draft.source_link ?? "";
  importPrerequisites.value = draft.prerequisites?.join(", ") ?? "";
  importKnowledgeContexts.value = draft.knowledgeContexts?.join(", ") ?? "";
  importSymbiosisMode.value = draft.symbiosisMode ?? "";
  importDraftForm.hidden = false;
  updateMultiDraftChrome();
  setImportStatus(
    message ??
      t(
        draft.origin === "bridge-json" ||
          draft.origin === "image-vl" ||
          draft.origin === "curriculum"
          ? "import_bridge_checked"
          : "import_quick_prepared",
      ),
  );
  importConcept.focus();
}

function prepareImportText(text: string, message?: string): void {
  importInput.value = text;
  try {
    renderImportDraft(parseMobileImport(text), message);
  } catch (error) {
    currentImportDraft = null;
    importDraftForm.hidden = true;
    showImport();
    showLibraryMode("add");
    setImportStatus(errorMessage(error), true);
    importInput.focus();
  }
}

function draftFromForm(): MobileTokenDraft {
  if (!currentImportDraft) throw new Error(t("draft_first"));
  return {
    origin: currentImportDraft.origin,
    slug: importSlug.value.trim(),
    title: importTitle.value.trim() || undefined,
    concept: importConcept.value.trim(),
    domain: importDomain.value.trim(),
    bloomLevel: Number(importBloom.value),
    question: importQuestion.value.trim() || null,
    context: importContext.value.trim() || undefined,
    source_link: importSourceLink.value.trim() || null,
    prerequisites: commaList(importPrerequisites.value),
    knowledgeContexts: commaList(importKnowledgeContexts.value),
    symbiosisMode:
      (importSymbiosisMode.value as MobileTokenDraft["symbiosisMode"]) ||
      undefined,
    provider: currentImportDraft.provider ?? undefined,
    topicId: currentImportDraft.topicId ?? undefined,
  };
}

function resetImport(): void {
  currentImportDraft = null;
  multiDraftController = null;
  materialState = null;
  materialReview.hidden = true;
  importFile.value = "";
  importInput.value = "";
  importImage.value = "";
  importDraftForm.reset();
  importDraftForm.hidden = true;
  importDraftProgress.hidden = true;
  importDraftProgress.textContent = "";
  skipImportDraftButton.hidden = true;
  confirmImportButton.textContent = t("save_token");
  setImportStatus("");
}

/** The native HTTPS request; the WebView cannot reach the providers itself. */
const nativeVisionRequest: VisionRequestFn = ({
  url,
  headers,
  body,
  timeoutMs,
}) => invoke<string>("vision_request", { url, headers, body, timeoutMs });

const MATERIAL_SELECTION_KEYS = {
  "no-files": "material_choose_first",
  unsupported: "material_unsupported",
  mixed: "material_mixed",
  "one-pdf": "material_one_pdf",
  "too-many": "material_too_many",
} as const;

function showMaterialReview(state: MaterialReviewState | null): void {
  materialState = state;
  materialReview.hidden = state === null;
  importEntry.hidden = state !== null;
  importDescText.hidden = state !== null;
  materialReviewStatus.textContent = "";
  if (state) {
    renderMaterialReview(materialReviewElements, state, getLocale());
    materialReview.scrollIntoView({ block: "start" });
  }
}

/**
 * Photos or a PDF → the connected model → the review list (ADR 2026-10-05,
 * Phase 8). Nothing is written until the learner confirms.
 */
async function runMaterialImport(): Promise<void> {
  const files = [...(importImage.files ?? [])];
  if (!currentUserId) return;
  const kinds = files.map(deviceFileKind);
  const selection = materialSelectionOfKinds(kinds);
  if (!selection.ok) {
    setImportStatus(t(MATERIAL_SELECTION_KEYS[selection.code]), true);
    return;
  }

  decomposeImageButton.disabled = true;
  prepareImportButton.disabled = true;
  try {
    const endpoints = await resolveMaterialEndpoints(db, selection.kind);
    if (endpoints.length === 0) {
      setImportStatus(
        t(
          selection.kind === "pdf"
            ? "material_no_file_model"
            : "material_no_image_model",
        ),
        true,
      );
      return;
    }
    setImportStatus(tf("material_working", { model: endpoints[0].label }));
    const read: DeviceMaterialFile[] = [];
    for (const [index, file] of files.entries()) {
      const kind = kinds[index];
      if (kind === "other") continue;
      read.push(
        await readDeviceMaterialFile(
          file,
          kind,
          Math.floor((MOBILE_REQUEST_MAX_BYTES * 3) / 4),
        ),
      );
    }
    const analysis = await analyzeMaterialOnDevice(db, read, {
      endpoints,
      locale: getLocale(),
      request: nativeVisionRequest,
    });
    const review = await reviewMaterialOnDevice(
      db,
      currentUserId,
      analysis.set,
    );
    setImportStatus("");
    showMaterialReview(
      createReviewState(review, analysis.model, analysis.sentTo),
    );
  } catch (error) {
    if (error instanceof MaterialFileError) {
      setImportStatus(
        error.reason === "heic"
          ? t("material_heic")
          : error.reason === "too-large"
            ? t("material_too_large")
            : tf("material_failed", { error: error.message }),
        true,
      );
    } else {
      setImportStatus(
        tf("material_failed", { error: errorMessage(error) }),
        true,
      );
    }
  } finally {
    decomposeImageButton.disabled = false;
    prepareImportButton.disabled = false;
  }
}

async function confirmMaterialReview(): Promise<void> {
  if (!materialState || !currentUserId) return;
  const state = materialState;
  materialReviewElements.confirm.disabled = true;
  materialReviewCancel.disabled = true;
  materialReviewStatus.textContent = t("material_saving");
  try {
    const result = await confirmMaterialOnDevice(
      db,
      currentUserId,
      state.review,
      state.choices,
      state.areas,
    );
    showMaterialReview(null);
    resetImport();
    await refresh(currentUserId);
    showDashboard();
    setStatus(
      tf("material_done", {
        cards: result.cardsCreated,
        bonus: result.bonusKept,
      }),
    );
    // New cards are searchable by text at once and by meaning shortly after.
    void runEmbeddingPass(false);
  } catch (error) {
    materialReviewStatus.textContent = tf("import_failed", {
      error: errorMessage(error),
    });
  } finally {
    materialReviewElements.confirm.disabled = false;
    materialReviewCancel.disabled = false;
  }
}

function queueSharedImport(payload: SharedImportPayload): void {
  localStorage.setItem(PENDING_IMPORT_STORAGE_KEY, payload.content);
  if (reviewSession.active) {
    setReviewStatus(t("shared_waits"));
  }
}

function openPendingImport(): boolean {
  if (reviewSession.active) return false;
  const pending = localStorage.getItem(PENDING_IMPORT_STORAGE_KEY);
  if (!pending) return false;
  localStorage.removeItem(PENDING_IMPORT_STORAGE_KEY);
  prepareImportText(pending, t("shared_as_draft"));
  return true;
}

async function takeSharedImport(): Promise<void> {
  if (takingSharedImport) return;
  takingSharedImport = true;
  try {
    const payload = await invoke<SharedImportPayload | null>(
      "shared_import_take",
    );
    if (!payload?.content) return;
    queueSharedImport(payload);
    if (currentUserId) openPendingImport();
  } catch (error) {
    if (currentUserId && !reviewSession.active) {
      showImport();
      setImportStatus(
        tf("shared_read_failed", { error: errorMessage(error) }),
        true,
      );
    }
  } finally {
    takingSharedImport = false;
  }
}

function parseDate(value: string): Date {
  const normalized = /(?:Z|[+-]\d\d:\d\d)$/.test(value)
    ? value
    : `${value.replace(" ", "T")}Z`;
  return new Date(normalized);
}

function formatDateTime(value: string): string {
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

/**
 * When a card is next up, in the terms a learner thinks in. A due date is
 * either "now-ish" or "some day" — the second and the year in
 * `8.8.2026, 07:34:53` were noise on every single row.
 */
function formatDueDay(value: string): string {
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return value;
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round(
    (startOfDay(date) - startOfDay(new Date())) / 86_400_000,
  );
  if (days <= 0) return t("due_today");
  if (days === 1) return t("due_tomorrow");
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

// ── Statistics (ADR 2026-08-01) ────────────────────────────────────────────
let statsPeriod: StatsPeriod = "day";

/** "45 s" / "3 min" / "3 min 20 s" — units come from the translation table. */
function formatStudyDuration(ms: number): string {
  if (ms < 60_000) return tf("duration_seconds", { n: Math.round(ms / 1000) });
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return seconds > 0
    ? tf("duration_minutes_seconds", { m: minutes, s: seconds })
    : tf("duration_minutes", { n: minutes });
}

function statsFormatters(): StatsFormatters {
  return {
    locale: learnerLocale ?? navigator.language,
    weekLabel: (week) => tf("stats_week_label", { week }),
    duration: formatStudyDuration,
  };
}

function setStatsPeriod(period: StatsPeriod): void {
  statsPeriod = period;
  for (const candidate of ["day", "week", "month"] as const) {
    const button = document.getElementById(`stats-period-${candidate}`);
    const active = candidate === period;
    button?.classList.toggle("active", active);
    button?.setAttribute("aria-selected", String(active));
  }
}

function renderStats(view: StatsView): void {
  statsSummary.textContent = view.rows.length
    ? [
        tf("stats_total_cards", {
          n: view.totalCards,
          cards: cardWord(view.totalCards),
        }),
        view.totalStudyTime
          ? tf("stats_total_time", { time: view.totalStudyTime })
          : t("stats_total_time_none"),
      ].join(" · ")
    : "";

  statsRows.replaceChildren();
  if (view.rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "stats-note";
    empty.textContent = t("stats_empty");
    statsRows.appendChild(empty);
    return;
  }

  for (const row of view.rows) {
    // Mobile CSS styles `.bars li` / `.track` / `.fill` (components.css).
    // Desktop class names (`stats-row*`) never had rules here, so iPad showed
    // only text while Android WebView sometimes still painted a bare width.
    const entry = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = row.label;
    // The raw bucket key stays reachable for anyone comparing with the CLI.
    label.title = row.bucket;

    const track = document.createElement("span");
    track.className = "track";
    track.setAttribute(
      "aria-label",
      tf("stats_row_aria", {
        label: row.label,
        n: row.reviewedCards,
        cards: cardWord(row.reviewedCards),
      }),
    );
    const fill = document.createElement("span");
    fill.className = "fill";
    fill.style.width = `${row.barPercent}%`;
    track.appendChild(fill);

    const count = document.createElement("span");
    count.className = "count";
    count.textContent = String(row.reviewedCards);

    const time = document.createElement("span");
    time.className = "time";
    time.textContent = row.studyTime ?? t("stats_time_none");

    entry.append(label, track, count, time);
    statsRows.appendChild(entry);
  }
}

/** Load and paint the series; the kernel read is local, so this works offline. */
async function refreshStats(): Promise<void> {
  if (!currentUserId) return;
  statsSummary.textContent = t("stats_loading");
  statsRows.replaceChildren();
  try {
    const view = await loadStatsView(
      db,
      currentUserId,
      statsPeriod,
      statsFormatters(),
    );
    renderStats(view);
  } catch (err) {
    statsSummary.textContent = "";
    statsRows.replaceChildren();
    const failed = document.createElement("p");
    failed.className = "stats-note error";
    failed.textContent = tf("stats_failed", { error: errorMessage(err) });
    statsRows.appendChild(failed);
  }
}

function renderQueue(queue: ReviewQueue): void {
  summary.textContent = tf("queue_summary", {
    count: queue.items.length,
    cards: cardWord(queue.items.length),
  });
  // The breakdown only names the buckets that are actually populated. Listing
  // "0 due, 0 again" every day taught the learner to stop reading the line.
  const parts: string[] = [];
  if (queue.reviewCount > 0) {
    parts.push(tf("queue_breakdown_due", { n: queue.reviewCount }));
  }
  if (queue.relearnCount > 0) {
    parts.push(tf("queue_breakdown_relearn", { n: queue.relearnCount }));
  }
  if (queue.newCount > 0) {
    parts.push(tf("queue_breakdown_new", { n: queue.newCount }));
  }
  setStatus(parts.join(" · "));
  nav.setDueBadge(queue.reviewCount + queue.relearnCount);
  queueList.replaceChildren();
  for (const item of queue.items) {
    const entry = document.createElement("li");
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = item.title;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = tf("queue_item_meta", {
      domain: item.topicTitle || item.domain || t("no_domain"),
      due: formatDueDay(item.dueAt),
    });
    entry.append(title, meta);
    queueList.append(entry);
  }
  startReviewButton.disabled = queue.items.length === 0;
}

function setReviewStatus(text: string, isError = false): void {
  reviewStatus.textContent = text;
  reviewStatus.classList.toggle("error", isError);
}

function setDiscussionStatus(text: string, isError = false): void {
  discussionStatus.textContent = text;
  discussionStatus.classList.toggle("error", isError);
}

function appendDiscussionTurn(
  role: "user" | "assistant",
  content: string,
  pending = false,
): void {
  const turn = document.createElement("div");
  turn.className = `discussion-turn ${role}${pending ? " pending" : ""}`;
  const roleLabel = document.createElement("span");
  roleLabel.className = "discussion-role";
  roleLabel.textContent = t(
    role === "user" ? "discussion_learner" : "discussion_zam",
  );
  const body = document.createElement("p");
  body.className = "discussion-turn-text";
  // Imported card text and model output are always inert in the review UI.
  body.textContent = content;
  turn.append(roleLabel, body);
  discussionTurns.append(turn);
}

function renderDiscussionTurns(pendingMessage?: string): void {
  discussionTurns.replaceChildren();
  for (const turn of discussion.turns) {
    appendDiscussionTurn(turn.role, turn.content);
  }
  if (pendingMessage) {
    appendDiscussionTurn("user", pendingMessage);
    appendDiscussionTurn("assistant", "…", true);
  }
  discussionTurns.scrollTop = discussionTurns.scrollHeight;
}

function clearDiscussionUi(): void {
  resetDiscussion(discussion);
  discussionPanel.hidden = true;
  discussionTurns.replaceChildren();
  discussionInput.value = "";
  discussionInput.disabled = false;
  discussionSendButton.disabled = true;
  setDiscussionStatus("");
  reviewChoiceNextBottom.hidden = true;
}

function openDiscussionForEvaluation(result: MobileEvaluationResult): void {
  const item = reviewSession.currentItem;
  const prompt = reviewSession.currentPrompt;
  if (!item || !prompt || !reviewSession.revealed) {
    clearDiscussionUi();
    return;
  }
  const card: DiscussionCardContext = {
    slug: item.slug,
    concept: prompt.concept,
    domain: item.domain,
    bloomLevel: item.bloomLevel,
    context: null,
    question: prompt.question,
    userAnswer: reviewSession.draftAnswer,
    sourceContent: null,
    sourceLink: prompt.sourceLink,
    feedback: result.evaluation.feedback,
  };
  if (!openDiscussion(discussion, card, { evaluationSuccessful: true })) {
    clearDiscussionUi();
    return;
  }
  discussionPanel.hidden = false;
  discussionInput.value = "";
  discussionInput.disabled = false;
  discussionSendButton.disabled = true;
  renderDiscussionTurns();
  setDiscussionStatus("");
}

async function sendDiscussionTurn(): Promise<void> {
  await pauseVoiceMode().catch(() => undefined);
  const message = discussionInput.value.trim();
  const guard = beginTurn(discussion, message);
  if (guard === null || !discussion.card) return;

  discussionInput.disabled = true;
  discussionSendButton.disabled = true;
  setDiscussionStatus(t("discussion_thinking"));
  renderDiscussionTurns(message);

  const card = discussion.card;
  const turns = [...discussion.turns];
  try {
    const result = await discussMobileReview({
      card,
      turns,
      message,
      locale: learnerLocale ?? navigator.language,
      endpoint: recallEndpoint(),
      onDeviceAvailable: platformFeatures.onDeviceEvaluation,
      preference: readAiPreference(storedAiPreferences(), "recall"),
      ports: evaluationPorts,
    });
    if (!completeTurn(discussion, guard, message, result.text)) return;
    discussionInput.value = "";
    renderDiscussionTurns();
    setDiscussionStatus(
      [
        tf("evaluation_backend", { model: result.modelLabel }),
        ...(result.fallbackReason
          ? [tf("evaluation_fallback", { reason: result.fallbackReason })]
          : []),
      ].join(" · "),
    );
  } catch (error) {
    if (!failTurn(discussion, guard)) return;
    renderDiscussionTurns();
    setDiscussionStatus(
      tf("discussion_failed", { error: errorMessage(error) }),
      true,
    );
  } finally {
    if (guard === discussion.seq && discussion.active) {
      discussionInput.disabled = false;
      discussionSendButton.disabled = !discussionInput.value.trim();
      discussionInput.focus();
    }
  }
}

function clearEvaluationUi(): void {
  currentEvaluation = null;
  evaluationPanel.hidden = true;
  evaluationVerdict.textContent = "";
  evaluationFeedback.textContent = "";
  evaluationMeta.textContent = "";
  clearDiscussionUi();
  for (const button of ratingButtons) button.classList.remove("suggested");
}

function ratingI18nKey(rating: 1 | 2 | 3 | 4): string {
  return (
    {
      1: "rating_again",
      2: "rating_hard",
      3: "rating_good",
      4: "rating_easy",
    } as const
  )[rating];
}

function verdictI18nKey(verdict: "correct" | "partial" | "incorrect"): string {
  return (
    {
      correct: "evaluation_verdict_correct",
      partial: "evaluation_verdict_partial",
      incorrect: "evaluation_verdict_incorrect",
    } as const
  )[verdict];
}

function showEvaluationUi(result: MobileEvaluationResult): void {
  currentEvaluation = result;
  evaluationPanel.hidden = false;
  evaluationVerdict.textContent = t(verdictI18nKey(result.evaluation.verdict));
  const coverage = result.evaluation.coverage;
  evaluationPoints.hidden = !coverage;
  evaluationPoints.textContent = coverage
    ? tf("points_score", {
        recalled: coverage.recalled,
        total: coverage.total,
      })
    : "";
  evaluationFeedback.textContent = result.evaluation.feedback;
  evaluationMeta.textContent = [
    tf("evaluation_suggested", {
      rating: t(ratingI18nKey(result.evaluation.suggestedRating)),
    }),
    tf("evaluation_backend", { model: result.modelLabel }),
    // A tier the learner did not choose says so, right where the model is
    // named (ADR 2026-08-09c §5). Null means they got what they asked for.
    ...(result.fallbackReason
      ? [tf("evaluation_fallback", { reason: result.fallbackReason })]
      : []),
  ].join(" · ");
  for (const button of ratingButtons) {
    const rating = Number(button.dataset.rating);
    button.classList.toggle(
      "suggested",
      rating === result.evaluation.suggestedRating,
    );
  }
}

/** Run intelligent evaluation for the current draft answer; null = self-rate. */
async function runSmartEvaluation(): Promise<MobileEvaluationResult | null> {
  const item = reviewSession.currentItem;
  const prompt = reviewSession.currentPrompt;
  const answer = reviewSession.draftAnswer.trim();
  if (!item || !prompt || !answer) return null;

  setReviewStatus(t("evaluating_answer"));
  try {
    const result = await evaluateMobileAnswer({
      card: {
        slug: item.slug,
        question: prompt.question,
        concept: prompt.concept,
        bloomLevel: item.bloomLevel,
        // Mobile queue items do not carry resolved source context yet.
        resolvedContext: null,
      },
      learnerAnswer: answer,
      locale: learnerLocale ?? navigator.language,
      endpoint: recallEndpoint(),
      onDeviceAvailable: platformFeatures.onDeviceEvaluation,
      preference: readAiPreference(storedAiPreferences(), "recall"),
      ports: evaluationPorts,
    });
    if (isStaleEvaluation(item.cardId)) return null;
    if (result) {
      showEvaluationUi(result);
      openDiscussionForEvaluation(result);
      setReviewStatus(
        tf("evaluation_suggested", {
          rating: t(ratingI18nKey(result.evaluation.suggestedRating)),
        }),
      );
      return result;
    }
    setReviewStatus(t("compare_and_rate"));
    return null;
  } catch (error) {
    if (isStaleEvaluation(item.cardId)) return null;
    clearEvaluationUi();
    if (error instanceof NoEvaluationBackendError) {
      // No key connected — the ordinary state of a fresh install. Ask for a
      // self-rating the same way an unanswered card does, rather than showing
      // a red failure the learner cannot act on and did not cause.
      setReviewStatus(t("compare_and_rate"));
      return null;
    }
    setReviewStatus(
      tf("evaluation_failed_self_rate", { error: errorMessage(error) }),
      true,
    );
    return null;
  }
}

/**
 * The learner can rate and move on while an evaluation is still running
 * (Nano generation, or even a first-use model download); a result for a card
 * that is no longer the revealed current card must not repaint the UI.
 */
function isStaleEvaluation(cardId: string): boolean {
  return (
    reviewSession.currentItem?.cardId !== cardId || !reviewSession.revealed
  );
}

function updateVoiceButton(): void {
  toggleVoiceButton.textContent = t(
    voiceController.active ? "voice_pause" : "voice_start",
  );
  toggleVoiceButton.setAttribute(
    "aria-pressed",
    voiceController.active ? "true" : "false",
  );
}

async function pauseVoiceMode(): Promise<void> {
  if (!voiceController.active) return;
  await voiceController.pause();
  updateVoiceButton();
}

function startVoiceMode(): void {
  // `learnerLocale` first, exactly as the evaluation path does. The pairing
  // payload's locale is a snapshot taken once, when the device was paired, and
  // `system.locale` defaults to "en" — so a device paired before the learner's
  // language was stored keeps speaking English forever, while the UI and the
  // evaluation have long since followed the database. And because "en" is a
  // real value, `??` never falls through to the device language either.
  const locale = resolveVoiceLocale(
    learnerLocale ?? currentPairing?.settings?.locale ?? navigator.language,
  );
  installVoiceDataButton.hidden = true;
  updateVoiceButton();
  void (async () => {
    await refreshVoiceCapabilities(locale);
    const plan = currentVoicePlan();
    if (!isVoiceModeUsable(plan)) {
      setReviewStatus(
        t(voiceUnavailableKey(plan) ?? "voice_unavailable"),
        true,
      );
      updateVoiceButton();
      return;
    }
    // Only meaningful while the device is doing the reading; pointing at an iOS
    // voice download would be nonsense when a cloud voice is speaking.
    if (plan.tts.tier === "local") void hintWhenOnlyCompactVoice(locale);
    // Never let a session leave the device without saying so. A learner who
    // chose quality-first knew the trade; one who fell back to the cloud
    // because the device could not serve the language did not.
    if (planLeavesDevice(plan)) setReviewStatus(t("voice_cloud_notice"));
    try {
      await voiceController.start(locale, {
        mode: voiceLoopMode(),
        revealTimeoutMs: currentLearningSettings.voiceRevealTimeoutSec * 1000,
        ratingTimeoutMs: currentLearningSettings.voiceRatingTimeoutSec * 1000,
      });
    } catch (error) {
      const message = errorMessage(error);
      installVoiceDataButton.hidden = !/(TTS|Sprachdaten|TTS-Stimme)/i.test(
        message,
      );
      setReviewStatus(tf("voice_paused_msg", { message }), true);
    } finally {
      updateVoiceButton();
    }
  })();
  updateVoiceButton();
}

/**
 * Ask the device what it can do locally **for one review language**.
 *
 * Cached per locale, not per app run: recognition and voices are per-language
 * on both platforms, so switching the review language invalidates the previous
 * answer. A shell without the command keeps the optimistic default, which is
 * how the companion behaved before the cloud tier existed.
 */
async function refreshVoiceCapabilities(locale: VoiceLocale): Promise<void> {
  if (voiceDeviceCapabilities && voiceCapabilitiesLocale === locale) return;
  try {
    voiceDeviceCapabilities = await invoke<MobileVoiceCapabilities>(
      "voice_capabilities",
      { locale },
    );
    voiceCapabilitiesLocale = locale;
  } catch {
    voiceDeviceCapabilities = null;
    voiceCapabilitiesLocale = null;
  }
}

/**
 * Render the engine selector and say what the current choice would actually
 * do, so "quality first" cannot silently mean "device anyway" on a device with
 * no speech model paired.
 */
function renderVoiceSettings(): void {
  voiceEngineSelect.value = voicePreference;
  for (const option of voiceEngineSelect.options) {
    option.textContent = t(`voice_engine_${option.value.replace(/-/g, "_")}`);
  }
  const cloud = cloudSpeechAvailability(cloudEndpoints);
  if (voicePreference === "quality-first" && !cloud.stt && !cloud.tts) {
    // The endpoints live in machine-local config on the desktop, so they only
    // reach a device through a pairing code made after one was configured.
    voiceEngineStatus.textContent = t("voice_cloud_unpaired");
    return;
  }
  voiceEngineStatus.textContent = t(
    `voice_engine_${voicePreference.replace(/-/g, "_")}_desc`,
  );
}

/**
 * Point at the one-time download when only a compact voice is installed.
 *
 * Every iOS language ships a small `default`-quality voice; the natural
 * sounding ones are downloaded on request. Without this the learner has no way
 * to know the flat read-aloud is a missing download rather than what ZAM
 * sounds like.
 */
async function hintWhenOnlyCompactVoice(locale: VoiceLocale): Promise<void> {
  if (!platformFeatures.voice) return;
  try {
    const result = await invoke<{ quality?: string }>("voice_quality", {
      locale,
    });
    if (result?.quality === "default") {
      setReviewStatus(t("voice_compact_voice_hint"));
    }
  } catch {
    // Android has no such command, and a missing hint must never stop a
    // session from starting.
  }
}

async function loadPreconditionCache(userId: string): Promise<void> {
  try {
    preconditionCache = await getPreconditionCandidates(db, userId);
  } catch (err) {
    console.warn("Failed to load precondition candidates:", err);
    preconditionCache = [];
  }
}

async function enrolledInScopeAtomIds(userId: string): Promise<string[]> {
  const cells = await getBundledCellsWithStatus(db, userId);
  return [
    ...new Set(
      cells
        .filter((cell) => cell.enrolled)
        .flatMap((cell) => cell.inScopeAtomIds),
    ),
  ];
}

function fillOfferActions(
  container: HTMLElement,
  actions: Array<{ label: string; primary?: boolean; onClick: () => void }>,
): void {
  container.replaceChildren();
  for (const action of actions) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = action.primary ? "btn primary" : "btn";
    button.textContent = action.label;
    button.addEventListener("click", action.onClick);
    container.appendChild(button);
  }
}

function hideReviewOffer(): void {
  reviewOffer.hidden = true;
  reviewCard.hidden = false;
}

function showReviewOffer(spec: {
  title: string;
  body: string;
  actions: Array<{ label: string; primary?: boolean; onClick: () => void }>;
}): void {
  showReview();
  reviewQuestion.textContent = "";
  reviewPointsExpected.hidden = true;
  reviewPointsExpected.textContent = "";
  reviewOfferTitle.textContent = spec.title;
  reviewOfferBody.textContent = spec.body;
  fillOfferActions(reviewOfferActions, spec.actions);
  reviewCard.hidden = true;
  reviewOffer.hidden = false;
}

function hideQueueOffer(): void {
  queueOffer.hidden = true;
  queueOfferActions.replaceChildren();
}

function showQueueOffer(spec: {
  title: string;
  body: string;
  actions: Array<{ label: string; primary?: boolean; onClick: () => void }>;
}): void {
  queueOfferTitle.textContent = spec.title;
  queueOfferBody.textContent = spec.body;
  fillOfferActions(queueOfferActions, spec.actions);
  queueOffer.hidden = false;
}

function showPreconditionOffer(precondition: PreconditionOffer): void {
  showReviewOffer({
    title: t("precondition_title"),
    body: tf("precondition_body", { title: precondition.title }),
    actions: [
      {
        label: t("precondition_known"),
        onClick: () => {
          void decidePrecondition(precondition.atomId, "known");
        },
      },
      {
        label: t("precondition_learn"),
        primary: true,
        onClick: () => {
          void decidePrecondition(precondition.atomId, "learn");
        },
      },
    ],
  });
}

async function decidePrecondition(
  atomId: string,
  decision: "known" | "learn",
): Promise<void> {
  if (!currentUserId) return;
  try {
    await assessPrecondition(db, {
      userId: currentUserId,
      atomId,
      decision,
    });
  } catch (error) {
    setReviewStatus(errorMessage(error), true);
    return;
  }
  reviewSession.markAtomAssessed(atomId);
  preconditionCache = [];
  if (decision === "learn") {
    hideReviewOffer();
    renderCurrentReview();
    return;
  }
  const summary = await reviewSession.dropAtom(atomId);
  if (summary) {
    await offerAfterQueueFromReview(summary);
    return;
  }
  renderCurrentReview();
}

async function offerAfterQueueFromReview(
  summary: MobileReviewSummary,
): Promise<void> {
  lookAgain();
  pendingSessionSummary = summary;
  if (!currentUserId) {
    renderSessionSummary(summary);
    return;
  }
  try {
    const candidates = await getPullForwardCandidates(db, currentUserId, {
      limit: 5,
    });
    const selectedCandidates = candidates.slice(0, 5);
    const cardIds = keepGoingCardIds(selectedCandidates);
    const extraNew = selectedCandidates.filter(
      (candidate) => candidate.reason === "new_in_scope",
    ).length;
    if (cardIds.length > 0) {
      showReviewOffer({
        title: t("keep_going_title"),
        body: t("keep_going_body"),
        actions: [
          {
            label: t("session_done_today"),
            onClick: () => {
              void offerBonusThenSummary(summary);
            },
          },
          {
            label: t("keep_going_yes"),
            primary: true,
            onClick: () => {
              void acceptKeepGoingFromReview(cardIds, extraNew, summary);
            },
          },
        ],
      });
      return;
    }
    await offerBonusThenSummary(summary);
  } catch (error) {
    console.warn("Failed to load keep-going candidates:", error);
    await offerBonusThenSummary(summary);
  }
}

async function acceptKeepGoingFromReview(
  cardIds: string[],
  extraNew: number,
  summary: MobileReviewSummary,
): Promise<void> {
  if (!currentUserId) return;
  try {
    await pullForwardCards(db, currentUserId, cardIds);
    const started = await reviewSession.start(currentUserId, {
      maxNew: extraNew,
    });
    if (!started) {
      renderSessionSummary(summary);
      return;
    }
    bonusIgnoredThisSession = false;
    await loadPreconditionCache(currentUserId);
    hideReviewOffer();
    renderCurrentReview();
  } catch (error) {
    setReviewStatus(errorMessage(error), true);
  }
}

/** Kept Bonus items from the learner's own imports, as one offer. */
async function loadImportBonusOffer(
  userId: string,
): Promise<ImportBonusOffer | null> {
  try {
    return importBonusOffer(await listImportBonus(db, userId));
  } catch (error) {
    console.warn("Failed to load import bonus items:", error);
    return null;
  }
}

function importBonusBody(offer: ImportBonusOffer): string {
  const source = offer.sourceTitle ?? t("import_bonus_untitled");
  return offer.titles.length === 1
    ? tf("import_bonus_body_one", { item: offer.titles[0], source })
    : tf("import_bonus_body_many", {
        count: offer.titles.length,
        items: offer.titles.join(", "),
        source,
      });
}

/** Take the offered items; false when that failed and the offer stays. */
async function takeImportBonusOffer(
  userId: string,
  offer: ImportBonusOffer,
  report: (message: string) => void,
): Promise<boolean> {
  try {
    await takeImportBonus(db, userId, offer.tokenIds);
  } catch (error) {
    report(errorMessage(error));
    return false;
  }
  bonusIgnoredThisSession = true;
  return true;
}

async function offerBonusThenSummary(
  summary: MobileReviewSummary,
): Promise<void> {
  if (!currentUserId || bonusIgnoredThisSession) {
    renderSessionSummary(summary);
    return;
  }
  const userId = currentUserId;
  // The learner's own imports come before the atom bonus (ADR 2026-10-05).
  const imported = await loadImportBonusOffer(userId);
  if (imported) {
    showReviewOffer({
      title: t("import_bonus_title"),
      body: importBonusBody(imported),
      actions: [
        {
          label: t("bonus_skip"),
          onClick: () => {
            bonusIgnoredThisSession = true;
            renderSessionSummary(summary);
          },
        },
        {
          label: t("bonus_accept"),
          primary: true,
          onClick: () => {
            void takeImportBonusOffer(userId, imported, (message) =>
              setReviewStatus(message, true),
            ).then((taken) => {
              if (taken) renderSessionSummary(summary);
            });
          },
        },
      ],
    });
    return;
  }
  const bonus = await loadBonusOffer(currentUserId);
  if (!bonus) {
    renderSessionSummary(summary);
    return;
  }
  showReviewOffer({
    title: t("bonus_title"),
    body: tf("bonus_body", {
      title: bonus.title,
      because: bonusBecause(bonus.restsOnTitles),
      unlocks: bonus.unlockCount,
    }),
    actions: [
      {
        label: t("bonus_skip"),
        onClick: () => {
          bonusIgnoredThisSession = true;
          renderSessionSummary(summary);
        },
      },
      {
        label: t("bonus_accept"),
        primary: true,
        onClick: () => {
          void acceptBonusThenSummary(bonus.atomId, summary);
        },
      },
    ],
  });
}

async function acceptBonusThenSummary(
  atomId: string,
  summary: MobileReviewSummary,
): Promise<void> {
  if (!currentUserId) {
    renderSessionSummary(summary);
    return;
  }
  try {
    await enrolBonusAtom(db, currentUserId, atomId);
  } catch (error) {
    setReviewStatus(errorMessage(error), true);
    return;
  }
  bonusIgnoredThisSession = true;
  renderSessionSummary(summary);
}

async function loadBonusOffer(userId: string): Promise<BonusOffer | null> {
  try {
    const inScopeAtomIds = await enrolledInScopeAtomIds(userId);
    const candidates = await bonusCandidates(db, userId, {
      inScopeAtomIds,
      limit: 1,
    });
    return candidates[0] ?? null;
  } catch (error) {
    console.warn("Failed to load bonus candidates:", error);
    return null;
  }
}

async function renderDashboardOffers(userId: string): Promise<void> {
  hideQueueOffer();
  try {
    const candidates = await getPullForwardCandidates(db, userId, { limit: 5 });
    const selectedCandidates = candidates.slice(0, 5);
    const cardIds = keepGoingCardIds(selectedCandidates);
    const extraNew = selectedCandidates.filter(
      (candidate) => candidate.reason === "new_in_scope",
    ).length;
    if (cardIds.length > 0) {
      showQueueOffer({
        title: t("keep_going_title"),
        body: t("keep_going_body"),
        actions: [
          {
            label: t("session_done_today"),
            onClick: () => {
              void renderDashboardBonus(userId);
            },
          },
          {
            label: t("keep_going_yes"),
            primary: true,
            onClick: () => {
              void acceptKeepGoingFromDashboard(userId, cardIds, extraNew);
            },
          },
        ],
      });
      return;
    }
    await renderDashboardBonus(userId);
  } catch (error) {
    console.warn("Failed to load keep-going candidates:", error);
    await renderDashboardBonus(userId);
  }
}

async function renderDashboardBonus(userId: string): Promise<void> {
  if (bonusIgnoredThisSession) {
    hideQueueOffer();
    return;
  }
  const imported = await loadImportBonusOffer(userId);
  if (imported) {
    showQueueOffer({
      title: t("import_bonus_title"),
      body: importBonusBody(imported),
      actions: [
        {
          label: t("bonus_skip"),
          onClick: () => {
            bonusIgnoredThisSession = true;
            hideQueueOffer();
          },
        },
        {
          label: t("bonus_accept"),
          primary: true,
          onClick: () => {
            void takeImportBonusOffer(userId, imported, (message) =>
              setStatus(message, true),
            ).then(async (taken) => {
              if (!taken) return;
              hideQueueOffer();
              await refresh(userId);
            });
          },
        },
      ],
    });
    return;
  }
  const bonus = await loadBonusOffer(userId);
  if (!bonus) {
    hideQueueOffer();
    return;
  }
  showQueueOffer({
    title: t("bonus_title"),
    body: tf("bonus_body", {
      title: bonus.title,
      because: bonusBecause(bonus.restsOnTitles),
      unlocks: bonus.unlockCount,
    }),
    actions: [
      {
        label: t("bonus_skip"),
        onClick: () => {
          bonusIgnoredThisSession = true;
          hideQueueOffer();
        },
      },
      {
        label: t("bonus_accept"),
        primary: true,
        onClick: () => {
          void acceptBonusFromDashboard(userId, bonus.atomId);
        },
      },
    ],
  });
}

async function acceptKeepGoingFromDashboard(
  userId: string,
  cardIds: string[],
  extraNew: number,
): Promise<void> {
  try {
    if ((await prepareReviewStart()) !== "start") return;
    await pullForwardCards(db, userId, cardIds);
    hideQueueOffer();
    const started = await reviewSession.start(userId, { maxNew: extraNew });
    if (!started) {
      await refresh(userId);
      return;
    }
    await loadPreconditionCache(userId);
    renderCurrentReview();
  } catch (error) {
    setStatus(errorMessage(error), true);
  }
}

async function acceptBonusFromDashboard(
  userId: string,
  atomId: string,
): Promise<void> {
  try {
    await enrolBonusAtom(db, userId, atomId);
    bonusIgnoredThisSession = true;
    hideQueueOffer();
    await refresh(userId);
  } catch (error) {
    setStatus(errorMessage(error), true);
  }
}

async function renderCurrentReview(message = ""): Promise<void> {
  const item = reviewSession.currentItem;
  const prompt = reviewSession.currentPrompt;
  if (!item || !prompt) return;

  const progress = reviewSession.progress;
  reviewProgress.textContent = tf("review_progress", {
    current: progress.current,
    total: progress.total,
  });
  reviewProgressFill.style.width = `${
    progress.total > 0 ? ((progress.current - 1) / progress.total) * 100 : 0
  }%`;

  if (item.atomId && !reviewSession.isAtomAssessed(item.atomId)) {
    const precondition = matchUnassessedPrecondition(
      item.atomId,
      preconditionCache,
    );
    if (precondition) {
      showPreconditionOffer(precondition);
      return;
    }
  }

  // Most callers do not await this render, so an admission failure must be
  // shown here rather than escaping as an unhandled rejection.
  let drained: MobileReviewSummary | null = null;
  try {
    drained = await reviewSession.confirmCurrent();
  } catch (error) {
    setReviewStatus(errorMessage(error), true);
    return;
  }
  if (drained) {
    await offerAfterQueueFromReview(drained);
    return;
  }
  if (reviewSession.currentItem?.cardId !== item.cardId) {
    await renderCurrentReview(message);
    return;
  }
  // Choice and Auto ask the kernel how this card is presented (ADR 2026-09-27).
  const mode = currentLearningSettings.learningMode;
  let format = await resolveCardFormat(mode);
  if (reviewSession.currentItem?.cardId !== item.cardId) return;
  const choicePick = reviewSession.choicePick;
  // Answered freely after all (voice keeps its Flash loop): rate it as Flash.
  if (format === "choice" && reviewSession.revealed && !choicePick) {
    format = "flash";
  }
  currentCardFormat = format;
  if (format !== "choice") clearChoiceAdvance();
  hideReviewOffer();
  showReview();
  // The title is free text, and for imported cards it is often the first
  // sentence of the answer — so before the reveal the meta line names only the
  // domain. A prompt that prints the answer underneath itself is not recall.
  // A card with a curriculum topic already names it before the question, so
  // its slug has no place here.
  const tierLabel =
    item.tier === "tier1_fast"
      ? t("tier_fast")
      : item.tier === "tier2_synthesis"
        ? t("tier_synthesis")
        : item.tier;
  const place = item.topicTitle ? null : item.domain || t("no_domain");
  const baseMeta = reviewSession.revealed
    ? place
      ? tf("review_meta", { title: item.title, domain: place })
      : item.title
    : place;
  reviewMeta.textContent = [baseMeta, tierLabel].filter(Boolean).join(" · ");
  renderQuestionWithTopic(
    reviewQuestion,
    cardTopic(item),
    prompt.question,
    prompt.question === item.question ? item.questionSegments : null,
    reviewImages,
  );
  // The count calibrates how long to keep digging; the points stay hidden.
  const showsPoints = shouldShowPointCount(prompt.concept, item.bloomLevel);
  reviewPointsExpected.hidden = !showsPoints;
  reviewPointsExpected.textContent = showsPoints
    ? tf("points_expected", { count: countAnswerPoints(prompt.concept) })
    : "";
  void renderMobileReviewMedia(item.tokenId);
  reviewAnswer.value = reviewSession.draftAnswer;
  reviewAnswer.disabled = reviewSession.revealed;
  const isFlash = format === "flash";
  const isChoice = format === "choice";
  // Choice and Auto present authored fast checks through the choice path.
  const fastCheck = isFlash || isChoiceOrAutoMode(mode) ? null : item.fastCheck;
  fastCheckShown = Boolean(fastCheck);
  renderReviewModeSwitcher(mode);
  reviewAnswerField.hidden = Boolean(fastCheck) || isFlash || isChoice;
  revealAnswerButton.hidden =
    reviewSession.revealed || Boolean(fastCheck) || isChoice;
  reviewFastCheckOptions.hidden = reviewSession.revealed || !fastCheck;
  reviewCard.classList.toggle("flash-mode", isFlash);
  reviewCard.classList.toggle(
    "flash-tap-zone",
    isFlash && !reviewSession.revealed,
  );
  renderChoiceStage(mode);
  renderChoiceOptions(isChoice);
  reviewFastCheckOptions.replaceChildren();
  if (fastCheck && !reviewSession.revealed) {
    for (const [optionIndex, label] of fastCheck.options.entries()) {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "btn";
      option.textContent = label;
      void renderCardText(option, fastCheck.optionSegments?.[optionIndex], label);
      option.dataset.fastCheckIndex = String(optionIndex);
      option.addEventListener("click", () => {
        reviewAnswer.value = label;
        reviewSession.updateDraftAnswer(label);
        reviewSession.markOptionsTapped();
        for (const button of reviewFastCheckOptions.querySelectorAll(
          "button",
        )) {
          (button as HTMLButtonElement).disabled = true;
        }
        revealAnswerButton.click();
      });
      reviewFastCheckOptions.appendChild(option);
    }
  }
  revealedAnswer.hidden = !reviewSession.revealed;
  renderChoiceResult();
  // A choice's rating follows from the pick: no rating buttons.
  reviewHowWell.hidden = Boolean(choicePick);
  reviewRatings.hidden = Boolean(choicePick);
  void renderCardText(
    expectedAnswer,
    item.conceptSegments,
    prompt.concept,
    reviewImages,
  );
  const source = webSourceLink(prompt.sourceLink, t("source_open_lesson"));
  reviewSource.hidden = !source;
  if (source) {
    reviewSource.href = source.href;
    reviewSource.textContent = source.label;
    reviewSource.title = source.title;
  }
  if (!reviewSession.revealed) clearEvaluationUi();
  else if (currentEvaluation) showEvaluationUi(currentEvaluation);
  for (const button of ratingButtons) {
    button.disabled = !reviewSession.revealed;
  }
  updateVoiceButton();
  closeCardMenu();
  hideCardEditPanel();
  setReviewStatus(message);
  if (
    !reviewSession.revealed &&
    !voiceController.active &&
    !fastCheck &&
    !isFlash &&
    !isChoice &&
    !radioGroupHasPendingFocus(reviewModeSwitcher)
  ) {
    reviewAnswer.focus();
  }
  prepareChoiceOptionsAhead();
}

/* ── Choice and Auto (ADR 2026-09-27) ────────────────────────────────────── */

/** How the card on screen is asked: a choice, a typed answer, or Flash. */
type CardFormat = "choice" | "answer" | "flash";

let currentCardFormat: CardFormat = "flash";
let currentRecallReason: RecallReason | null = null;
/** For an unsuitable card: which rule excluded it (bloom_level, answer_media). */
let currentRecallDetail: string | null = null;
/** Whether the card on screen shows its authored fast-check options. */
let fastCheckShown = false;
let choiceAdvanceTimer: number | null = null;
let choicePrepareInFlight = false;
/**
 * Cards whose options were prepared (or tried) since they were last rated, so
 * a card no model can serve does not cost a call on every render.
 */
const choicePreparedCardIds = new Set<string>();

function isChoiceOrAutoMode(
  mode: StudyLearningMode = currentLearningSettings.learningMode,
): boolean {
  return mode === "choice" || mode === "auto";
}

function isFlashCard(): boolean {
  return currentCardFormat === "flash";
}

/** Voice keeps its Flash loop in Choice and Auto; spoken choices come later. */
function voiceLoopMode(): StudyLearningMode {
  return isChoiceOrAutoMode() ? "flash" : currentLearningSettings.learningMode;
}

/**
 * The free-recall format Auto switches a card to (Decision 8): an AI-checked
 * answer when a model can judge it and the learner did not pin Flash.
 */
function autoRecallFormat(): CardFormat {
  return recallEndpoint() && currentLearningSettings.autoRecallPin !== "flash"
    ? "answer"
    : "flash";
}

async function resolveCardFormat(mode: StudyLearningMode): Promise<CardFormat> {
  currentRecallReason = null;
  currentRecallDetail = null;
  if (mode === "flash") return "flash";
  if (!isChoiceOrAutoMode(mode)) return "answer";
  let presentation: AnswerPresentation;
  try {
    presentation = await reviewSession.presentCurrent(mode);
  } catch (error) {
    // A card is never blocked for want of options.
    console.warn("Choice presentation failed; asking the card freely:", error);
    presentation = { format: "recall", reason: "no_options" };
  }
  if (presentation.format === "choice") return "choice";
  currentRecallReason = presentation.reason;
  currentRecallDetail = presentation.detail ?? null;
  return mode === "auto" ? autoRecallFormat() : "flash";
}

function clearChoiceAdvance(): void {
  if (choiceAdvanceTimer !== null) {
    window.clearTimeout(choiceAdvanceTimer);
    choiceAdvanceTimer = null;
  }
}

/** Auto's "Now without options" badge and Choice's reason for no options. */
function renderChoiceStage(mode: StudyLearningMode): void {
  reviewChoiceStage.hidden = !(
    mode === "auto" && currentRecallReason === "probe"
  );
  reviewChoiceStage.textContent = t("choice_now_without_options");
  const reason = currentRecallReason;
  const key =
    mode === "choice" &&
    !reviewSession.revealed &&
    (reason === "unsuitable" ||
      reason === "no_options" ||
      reason === "curated_disputed")
      ? `choice_notice_${reason}${
          reason === "unsuitable" && currentRecallDetail
            ? `_${currentRecallDetail}`
            : ""
        }`
      : null;
  reviewChoiceNotice.hidden = key === null;
  reviewChoiceNotice.textContent = key ? t(key) : "";
}

function renderChoiceOptions(show: boolean): void {
  reviewChoiceOptions.replaceChildren();
  const presentation = reviewSession.presentation;
  if (!show || presentation?.format !== "choice") {
    reviewChoiceOptions.hidden = true;
    reviewChoiceModel.hidden = true;
    return;
  }
  reviewChoiceOptions.hidden = false;
  // Like a question variation: say which model wrote the wrong answers.
  const models = [
    ...new Set(
      presentation.choice.entries
        .filter((entry) => entry.source === "generated" && entry.model?.trim())
        .map((entry) => entry.model!.trim()),
    ),
  ];
  reviewChoiceModel.hidden = models.length === 0;
  reviewChoiceModel.textContent = models.length
    ? tf("choice_options_by", { model: models.join(", ") })
    : "";
  const { options, correctIndex } = presentation.choice;
  const pick = reviewSession.choicePick;
  for (const [index, label] of options.entries()) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "btn choice-option";
    option.dataset.choiceIndex = String(index);
    const key = document.createElement("span");
    key.className = "choice-key";
    key.textContent = String(index + 1);
    const text = document.createElement("span");
    // Imported card text is always inert in the review UI.
    text.textContent = label;
    option.append(key, text);
    if (pick) {
      option.disabled = true;
      if (index === correctIndex) option.classList.add("choice-correct");
      else if (pick.chosen === index) option.classList.add("choice-wrong");
    }
    option.addEventListener("click", () => pickChoice(index));
    reviewChoiceOptions.appendChild(option);
  }
  const dontKnow = document.createElement("button");
  dontKnow.type = "button";
  dontKnow.className = "btn plain";
  dontKnow.textContent = t("choice_dont_know");
  dontKnow.disabled = pick !== null;
  dontKnow.addEventListener("click", () => pickChoice("dont_know"));
  reviewChoiceOptions.appendChild(dontKnow);
}

/** The pick is the answer; the rating follows from it (Decision 3). */
function pickChoice(chosen: ChoicePick): void {
  const presentation = reviewSession.presentation;
  if (presentation?.format !== "choice" || reviewSession.choicePick) return;
  void pauseVoiceMode().catch(() => undefined);
  try {
    reviewSession.choose(chosen);
  } catch (error) {
    setReviewStatus(errorMessage(error), true);
    return;
  }
  void renderCurrentReview();
  if (chosen === presentation.choice.correctIndex) {
    choiceAdvanceTimer = window.setTimeout(() => {
      choiceAdvanceTimer = null;
      void submitCurrentChoice();
    }, 1200);
  }
}

function renderChoiceResult(): void {
  const presentation = reviewSession.presentation;
  const pick = reviewSession.choicePick;
  if (presentation?.format !== "choice" || !pick) {
    reviewChoiceResult.hidden = true;
    return;
  }
  const { options, correctIndex, entries } = presentation.choice;
  const { chosen, disputed } = pick;
  const correct = chosen === correctIndex;
  const answer = options[correctIndex] ?? "";
  reviewChoiceStatus.textContent = correct
    ? t("choice_correct")
    : disputed
      ? t("choice_disputed")
      : chosen === "dont_know"
        ? tf("choice_dont_know_result", { answer })
        : tf("choice_wrong", { answer });
  reviewChoiceResult.classList.toggle("correct", correct || disputed);
  reviewChoiceResult.classList.toggle("wrong", !correct && !disputed);

  let reason = "";
  if (typeof chosen === "number" && !correct && !disputed) {
    const entry = entries[chosen];
    reason =
      entry?.source === "derived"
        ? entry.reason
          ? tf("choice_answers_other", { question: entry.reason })
          : ""
        : (entry?.reason ?? "");
  }
  reviewChoiceContrast.textContent = reason;
  reviewChoiceContrast.hidden = reason === "";
  reviewChoiceAsk.hidden =
    correct || disputed || !recallEndpoint() || discussion.active;
  reviewChoiceDispute.hidden =
    typeof chosen !== "number" || correct || disputed;
  reviewChoiceResult.hidden = false;
}

async function submitCurrentChoice(): Promise<void> {
  clearChoiceAdvance();
  if (!reviewSession.choicePick) return;
  await finishRating(() => reviewSession.rateChoice());
}

/** "Ask": the follow-up chat, opened with a one-tap starter (Decision 7). */
function openChoiceDiscussion(): void {
  const item = reviewSession.currentItem;
  const prompt = reviewSession.currentPrompt;
  const presentation = reviewSession.presentation;
  const pick = reviewSession.choicePick;
  if (!item || !prompt || presentation?.format !== "choice" || !pick) return;
  clearChoiceAdvance();
  const { options, correctIndex } = presentation.choice;
  const answer = options[correctIndex] ?? "";
  const chosen =
    pick.chosen === "dont_know" ? null : (options[pick.chosen] ?? null);
  const card: DiscussionCardContext = {
    slug: item.slug,
    concept: prompt.concept,
    domain: item.domain,
    bloomLevel: item.bloomLevel,
    context: null,
    question: prompt.question,
    userAnswer: chosen ?? "",
    sourceContent: null,
    sourceLink: prompt.sourceLink,
    feedback: tf("choice_discussion_frame", {
      chosen: chosen ?? t("choice_dont_know"),
      answer,
    }),
    choice: { options, chosen, answer },
  };
  if (!openDiscussion(discussion, card, { evaluationSuccessful: true })) return;
  discussionPanel.hidden = false;
  reviewChoiceNextBottom.hidden = false;
  renderDiscussionTurns();
  discussionInput.value = t("choice_ask_starter");
  discussionInput.disabled = false;
  setDiscussionStatus("");
  renderChoiceResult();
  void sendDiscussionTurn();
}

function disputeCurrentChoice(): void {
  clearChoiceAdvance();
  reviewSession.disputeChoice();
  renderChoiceResult();
}

/**
 * Prepare generated options for the next cards in the background (Decision
 * 6). It never blocks the card on screen, and each card is tried once per app
 * run, so a card no model can serve does not cost a call on every render.
 */
function prepareChoiceOptionsAhead(): void {
  if (
    !currentUserId ||
    !isChoiceOrAutoMode() ||
    choicePrepareInFlight ||
    !cloudEndpoints.text
  ) {
    return;
  }
  const cardIds = reviewSession
    .upcomingCardIds(3)
    .filter((cardId) => !choicePreparedCardIds.has(cardId));
  if (cardIds.length === 0) return;
  for (const cardId of cardIds) choicePreparedCardIds.add(cardId);
  choicePrepareInFlight = true;
  void prepareMobileChoiceOptions(db, {
    userId: currentUserId,
    cardIds,
    preference: readAiPreference(storedAiPreferences(), "text"),
  })
    .then((result) => {
      if (result.modelCalls > 0) {
        console.info(
          `Choice options: ${result.prepared} prepared, ${result.modelCalls} model calls`,
        );
      }
    })
    .catch((error: unknown) => {
      console.warn("Choice options could not be prepared:", error);
    })
    .finally(() => {
      choicePrepareInFlight = false;
    });
}

/* ── Confirming something destructive ────────────────────────────────────── */

/**
 * Two taps instead of a system dialog.
 *
 * `window.confirm` does nothing inside Tauri's WKWebView — no panel appears
 * and it returns `false` immediately, so every call guarded by it was a button
 * that quietly did nothing. That is how "Delete card" in the Library shipped
 * from 0.29.0 to 0.29.2: it looked like a working control and never removed a
 * card. Verified on the iPad (A16) simulator; the mobile shell has no dialog
 * plugin, which is why the desktop's approach cannot simply be copied.
 *
 * Arming the button in place is better here than a modal anyway: the warning
 * appears on the control the thumb is already on, and walking away — closing
 * the menu, leaving the card — disarms it.
 */
/*
 * Declared up here, assigned below: `closeCardMenu` and `showLibraryMode` both
 * disarm, and both are defined before the buttons they disarm are wired. A
 * `const` would put them in the temporal dead zone for anything that ran
 * during module evaluation — optional chaining does not save you from that.
 */
let disarmCardDelete: (() => void) | undefined;
let disarmLibraryDelete: (() => void) | undefined;
let disarmEndpointDelete: (() => void) | undefined;

function armDestructive(
  button: HTMLButtonElement,
  armedLabel: string,
  onConfirm: () => void | Promise<void>,
): () => void {
  const restingLabel = button.textContent ?? "";
  let armed = false;

  const disarm = (): void => {
    armed = false;
    button.textContent = restingLabel;
    button.classList.remove("armed");
  };

  button.addEventListener("click", async () => {
    if (!armed) {
      armed = true;
      button.textContent = armedLabel;
      button.classList.add("armed");
      return;
    }
    disarm();
    await onConfirm();
  });

  return disarm;
}

/* ── Fixing a card without leaving the session ───────────────────────────── */

function closeCardMenu(): void {
  cardManageMenu.classList.add("hidden");
  cardManageButton.setAttribute("aria-expanded", "false");
  // Walking away from the menu is a change of mind, not a pending deletion.
  disarmCardDelete?.();
}

function hideCardEditPanel(): void {
  cardEditPanel.classList.add("hidden");
  cardEditStatus.textContent = "";
  cardEditStatus.classList.remove("error");
}

function setCardEditStatus(text: string, isError = false): void {
  cardEditStatus.textContent = text;
  cardEditStatus.classList.toggle("error", isError);
}

/**
 * Open the editor on the card being reviewed.
 *
 * The answer is shown here whether or not it has been revealed — you cannot
 * correct a card you are not allowed to read, and someone who has opened the
 * editor has already decided this card is wrong rather than hard.
 */
function openCardEditPanel(): void {
  const prompt = reviewSession.currentPrompt;
  if (!prompt) return;
  cardEditQuestion.value = prompt.question;
  cardEditConcept.value = prompt.concept;
  cardEditPanel.classList.remove("hidden");
  setCardEditStatus("");
  cardEditQuestion.focus();
}

cardManageButton.addEventListener("click", () => {
  if (!cardManageMenu.classList.contains("hidden")) {
    closeCardMenu();
    return;
  }
  cardManageMenu.classList.remove("hidden");
  cardManageButton.setAttribute("aria-expanded", "true");
});

cardEditItem.addEventListener("click", () => {
  closeCardMenu();
  openCardEditPanel();
});

/*
 * Translate stays tappable even with no model connected.
 *
 * A greyed-out row cannot explain itself on a touch screen — there is no
 * hover, so `title` never appears and the learner is left with a dead entry
 * and no reason. `translateCard` resolves the registry before it touches the
 * network, so the "connect a model first" answer is immediate; a sentence in
 * the panel beats silence.
 */
cardTranslateItem.addEventListener("click", async () => {
  closeCardMenu();
  const prompt = reviewSession.currentPrompt;
  if (!prompt) return;
  openCardEditPanel();
  cardTranslateItem.disabled = true;
  setCardEditStatus(t("card_translating"));
  try {
    const translated = await translateCard(
      db,
      { question: cardEditQuestion.value, concept: cardEditConcept.value },
      learnerLocale ?? resolveLocale(navigator.language),
    );
    // Into the fields, not into the database: a model that mangles a term of
    // art is ordinary, and overwriting the card with its guess is not
    // recoverable. The learner reads it, fixes it, then saves.
    cardEditQuestion.value = translated.question;
    cardEditConcept.value = translated.concept;
    setCardEditStatus(t("card_translated"));
  } catch (error) {
    setCardEditStatus(translationFailureMessage(error), true);
  } finally {
    cardTranslateItem.disabled = false;
  }
});

/**
 * Say what the learner can do about it, not what the endpoint said.
 *
 * The raw failure is a line of provider JSON — the same kind of untranslated
 * internal text that made self-rating look like a crash. The two cases anyone
 * can act on are a rejected key and a rate limit; everything else is "it did
 * not work, try again", because nothing else is actionable from here.
 */
function translationFailureMessage(error: unknown): string {
  if (error instanceof NoTranslationBackendError) {
    return t("card_translate_needs_ai");
  }
  const status =
    error instanceof TranslationFailedError ? error.status : undefined;
  if (status === 401 || status === 403) return t("card_translate_bad_key");
  if (status === 429) return t("card_translate_busy");
  return tf("card_translate_failed", { error: errorMessage(error) });
}

cardEditSaveButton.addEventListener("click", async () => {
  const item = reviewSession.currentItem;
  if (!item) return;
  const question = cardEditQuestion.value.trim();
  const concept = cardEditConcept.value.trim();
  if (!concept) {
    setCardEditStatus(t("card_edit_needs_concept"), true);
    return;
  }
  cardEditSaveButton.disabled = true;
  setCardEditStatus(t("card_edit_saving"));
  try {
    await saveCardEdit(db, item.tokenId, { question, concept });
    // The queue is a snapshot from when the session started, so the running
    // session has to be told as well — otherwise the very next repaint shows
    // the old wording back again and the save looks like it failed.
    reviewSession.applyCardEdit({ question, concept });
    // Feedback and an open discussion were grounded in the old wording. Keep
    // neither attached to a card the learner has just corrected.
    clearEvaluationUi();
    renderCurrentReview(t("card_edit_saved"));
  } catch (error) {
    setCardEditStatus(errorMessage(error), true);
  } finally {
    cardEditSaveButton.disabled = false;
  }
});

cardEditCancelButton.addEventListener("click", () => {
  hideCardEditPanel();
});

disarmCardDelete = armDestructive(
  cardDeleteItem,
  t("card_delete_confirm"),
  async () => {
    closeCardMenu();
    const item = reviewSession.currentItem;
    if (!item || !currentUserId) return;
    try {
      await removeCard(db, item.tokenId, currentUserId);
      // No rating: a deleted card has no FSRS outcome to record. It leaves the
      // queue, and the session is one card shorter than it started.
      const summary = await reviewSession.dropCurrent();
      if (summary) {
        await offerAfterQueueFromReview(summary);
        await refresh(currentUserId);
      } else {
        renderCurrentReview(t("card_deleted"));
      }
    } catch (error) {
      setReviewStatus(errorMessage(error), true);
    }
  },
);

function renderSessionSummary(result: MobileReviewSummary): void {
  pendingSessionSummary = null;
  clearEvaluationUi();
  hideReviewOffer();
  sessionSummaryText.textContent = tf("summary_text", {
    completion: t(result.stopped ? "session_ended" : "session_done"),
    done: result.completedCount,
    total: result.totalCount,
    cards: cardWord(result.totalCount),
    again: result.againCount,
    next: result.nextDueAt
      ? formatDateTime(result.nextDueAt)
      : t("no_more_cards"),
  });
  showSessionSummary();
}

async function refresh(userId: string): Promise<void> {
  const user = (await db
    .prepare("SELECT COUNT(*) AS card_count FROM cards WHERE user_id = ?")
    .get(userId)) as { card_count: number } | undefined;
  const cardCount = Number(user?.card_count ?? 0);
  if (cardCount === 0) {
    summary.textContent = t("library_empty");
    setStatus("");
    queueList.replaceChildren();
    startReviewButton.disabled = true;
    nav.setDueBadge(0);
    hideQueueOffer();
    void reminderNotes.note({ cards: 0 });
    return;
  }
  const queue = await buildReviewQueue(db, { userId, onePerAtom: true });
  void reminderNotes.note({ cards: dueCards(queue) });
  if (queue.items.length === 0) {
    // A library with cards but nothing scheduled is a good day, not an empty
    // screen — say so rather than showing "0".
    summary.textContent = t("queue_nothing_due");
    setStatus("");
    queueList.replaceChildren();
    startReviewButton.disabled = true;
    nav.setDueBadge(0);
    await renderDashboardOffers(userId);
    return;
  }
  hideQueueOffer();
  renderQueue(queue);
}

async function restoreReviewSession(
  userId: string,
): Promise<MobileReviewRestoreResult["kind"]> {
  const restored = await reviewSession.restore(userId);
  if (restored.kind === "active") {
    await loadPreconditionCache(userId);
    renderCurrentReview(t("session_resumed"));
  } else if (restored.kind === "completed") {
    await offerAfterQueueFromReview(restored.summary);
  } else {
    showDashboard();
  }
  return restored.kind;
}

/**
 * Online-only reachability check (ADR 2026-07-23). There is no local replica
 * to push/pull; `db.sync` verifies the remote primary answers.
 */
async function synchronize(report?: (message: string) => void): Promise<void> {
  await syncWithRetry(
    async () => {
      await db.sync?.();
    },
    {
      onRetry: ({ attempt, error }) =>
        report?.(tf("sync_retry", { attempt, error: error.message })),
    },
  );
}

/** Route an expired/rotated token to re-pairing without discarding the session. */
function promptRepair(reason: string): void {
  remoteDashboardRecoveryNeeded = false;
  connection.textContent = t("offline");
  connection.classList.add("offline");
  showPairing(Boolean(currentPairing));
  setPairingStatus(reason, true);
}

function setRemoteOnline(): void {
  remoteDashboardRecoveryNeeded = false;
  connection.textContent = t("synced");
  connection.classList.remove("offline");
}

function setRemoteOffline(
  error: unknown,
  options?: { pairingJustSaved?: boolean },
): void {
  remoteDashboardRecoveryNeeded = true;
  connection.textContent = t("offline");
  connection.classList.add("offline");
  setStatus(
    remoteStartupIncomplete
      ? options?.pairingJustSaved
        ? t("paired_session_retry")
        : tf("session_restore_retry", { error: errorMessage(error) })
      : tf("offline_sync_failed", { error: errorMessage(error) }),
    true,
  );
}

async function resumeRemoteStartup(): Promise<RemoteStartupResumeOutcome> {
  if (
    !currentPairing ||
    !remoteStartupIncomplete ||
    scanButton.disabled ||
    reviewSession.active ||
    nav.currentRoot() === "review"
  ) {
    return "skipped";
  }
  const run = await connectionCoordinator.run("auto", async (turn) => {
    if (
      !currentPairing ||
      !remoteStartupIncomplete ||
      turn.isSuperseded() ||
      reviewSession.active ||
      nav.currentRoot() === "review"
    ) {
      return "skipped" as const;
    }
    try {
      return await connect(currentPairing, false, turn);
    } catch (error) {
      if (turn.isSuperseded()) return "skipped" as const;
      const message = errorMessage(error);
      if (classifySyncError(message) === "auth") {
        remoteStartupIncomplete = false;
        promptRepair(tf("token_expired_repair", { message }));
        return "failed" as const;
      }
      if (nav.currentRoot() === "pairing") {
        setPairingStatus(tf("stored_pairing_failed", { error: message }), true);
      } else {
        // Keep the dashboard and its retry button available after a failed retry.
        setRemoteOffline(error);
      }
      return "failed" as const;
    }
  });
  return run.status === "completed" ? run.value : "skipped";
}

function prepareReviewStart(): Promise<ReviewStartGate> {
  return prepareRemoteReviewStart({
    isConnectionBusy: () => connectionCoordinator.isBusy(),
    isStartupIncomplete: () => remoteStartupIncomplete,
    resumeStartup: resumeRemoteStartup,
  });
}

async function connect(
  payload: ZamPairPayloadV1,
  requireInitialSync: boolean,
  turn?: ConnectionTurn,
): Promise<RemoteStartupResumeOutcome> {
  const superseded = () => Boolean(turn?.isSuperseded());
  if (superseded()) return "skipped";
  setStatus(t("opening_server_db"));
  habits.forget();
  reviewSession.detach();
  await remoteSchema.reset();
  if (superseded()) return "skipped";
  await invoke("db_close");
  if (superseded()) return "skipped";
  await invoke("db_open", {
    syncUrl: payload.database.url,
    authToken: payload.database.token,
  });
  if (superseded()) return "skipped";

  let syncError: SyncError | undefined;
  try {
    setStatus(t("syncing"));
    await synchronize(
      requireInitialSync
        ? (message) => setPairingStatus(message, true)
        : (message) => setStatus(message, true),
    );
  } catch (error) {
    if (superseded()) return "skipped";
    syncError =
      error instanceof SyncError
        ? error
        : new SyncError("transient", errorMessage(error));
    if (requireInitialSync) throw error;
  }
  if (superseded()) return "skipped";

  if (!syncError) {
    try {
      const outcome = await remoteSchema.ensure(
        requireInitialSync
          ? () => setPairingStatus(t("upgrading_server_db"))
          : showUpgrade,
      );
      if (outcome.status === "cancelled" || superseded()) return "skipped";
    } catch (error) {
      if (superseded()) return "skipped";
      syncError =
        error instanceof SyncError
          ? error
          : new SyncError("transient", errorMessage(error));
      if (requireInitialSync) throw syncError;
    }
  }
  if (superseded()) return "skipped";

  currentUserId = payload.learner.userId;
  await refresh(payload.learner.userId);
  if (superseded()) return "skipped";
  const {
    value: restoredKind,
    error,
    retryStartup,
  } = await finishRemoteStartup({
    syncError,
    savePairing: requireInitialSync
      ? () =>
          invoke<void>("pairing_save", {
            payload: serializeZamPairPayload(payload),
          })
      : undefined,
    selectPairing() {
      currentPairing = payload;
      remoteStartupIncomplete = true;
    },
    async restoreSession(): Promise<
      MobileReviewRestoreResult["kind"] | undefined
    > {
      if (superseded()) return;
      showApp(payload);
      await refreshStudyLearningSettings();
      if (superseded()) return;
      const kind = await restoreReviewSession(payload.learner.userId);
      if (superseded()) return;
      await takeSharedImport();
      if (!superseded()) openPendingImport();
      return kind;
    },
  });
  if (superseded()) return "skipped";
  remoteStartupIncomplete = retryStartup;
  if (error?.kind === "auth") {
    promptRepair(tf("token_expired_repair", { message: error.message }));
    return "failed";
  }
  if (error) {
    setRemoteOffline(error, { pairingJustSaved: requireInitialSync });
    return "failed";
  }
  setRemoteOnline();
  return restoredKind ?? "none";
}

async function applyPairing(input: string | unknown): Promise<void> {
  if (connectionCoordinator.isManualBusy()) return;
  const payload = parseZamPairPayload(input);
  setPairingStatus(t("pairing_checking"));
  setPairingBusy(true);
  try {
    await connectionCoordinator.run("manual", async (turn) => {
      const previousPairing = currentPairing;
      const previousUserId = currentUserId;
      try {
        await connect(payload, true, turn);
      } catch (error) {
        if (turn.isSuperseded()) return;
        if (previousPairing) {
          try {
            await connect(previousPairing, false, turn);
          } catch {
            // Keep the re-pair screen usable even if the previous replica is unavailable.
          }
        } else if (previousUserId) {
          // No previous pairing, but a learner *was* loaded — so this session came
          // from a device-local library, and `connect` has already closed it in
          // order to open the remote. A bad token or an unreachable host then
          // leaves no database open at all: every screen renders "database is not
          // open" and only a force-quit recovers. Put the local library back.
          try {
            await remoteSchema.reset();
            if (turn.isSuperseded()) return;
            await invoke("db_close");
            if (turn.isSuperseded()) return;
            await invoke("db_open", {});
            if (turn.isSuperseded()) return;
            const setup = await prepareLocalLibrary(db);
            if (turn.isSuperseded()) return;
            if (setup) await openLocalLibrary(setup);
          } catch {
            // Nothing further to try; the message below is still shown.
          }
        }
        if (turn.isSuperseded()) return;
        showPairing(Boolean(previousPairing) || Boolean(previousUserId));
        setPairingStatus(
          tf("pairing_failed", { error: errorMessage(error) }),
          true,
        );
      }
    });
  } finally {
    setPairingBusy(false);
  }
}

scanButton.addEventListener("click", async () => {
  try {
    let permission = await checkPermissions();
    if (permission !== "granted") permission = await requestPermissions();
    if (permission !== "granted") {
      cameraSettingsButton.hidden = false;
      setPairingStatus(t("camera_denied"), true);
      return;
    }
    setPairingStatus(t("camera_open"));
    const result = await scan({
      cameraDirection: "back",
      formats: [Format.QRCode],
    });
    await applyPairing(result.content);
  } catch (error) {
    setPairingStatus(tf("scan_failed", { error: errorMessage(error) }), true);
  }
});

cameraSettingsButton.addEventListener("click", () => void openAppSettings());

manualForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void applyPairing({
    type: ZAM_PAIR_TYPE,
    version: ZAM_PAIR_VERSION,
    createdAt: new Date().toISOString(),
    database: {
      url: manualUrl.value.trim(),
      token: manualToken.value.trim(),
    },
    learner: { userId: manualUser.value.trim() },
    settings: { locale: navigator.language.split("-")[0] || "de" },
  });
});

cancelPairingButton.addEventListener("click", () => {
  if (connectionCoordinator.isManualBusy()) return;
  if (currentPairing) showApp(currentPairing);
});

repairButton.addEventListener("click", () => showPairing(true));

pairingBackButton.addEventListener("click", () => {
  if (connectionCoordinator.isManualBusy()) return;
  if (currentUserId) showDashboard();
  else nav.showRoot("setup");
});

initRadioGroupKeyboard(settingsModeSwitcher);
initRadioGroupKeyboard(reviewModeSwitcher);

settingsModeSimple.addEventListener("click", () => {
  chooseSettingsViewMode("simple");
});
settingsModeAdvanced.addEventListener("click", () => {
  chooseSettingsViewMode("advanced");
});

/**
 * A tab is reachable at any moment, so each one refreshes what it shows on
 * arrival rather than relying on whoever navigated there to have done it.
 */
nav.onTabChange((tab) => {
  if (tab === "learn") {
    void habits.refresh();
    return;
  }
  if (tab === "library") {
    openCard = null;
    showLibraryMode("browse");
    void refreshLibrary();
    return;
  }
  if (tab === "progress") {
    void refreshStats();
    void atlas.refresh();
    return;
  }
  if (tab === "settings") {
    habitsShown.checked = readHabitsShown(localStorage);
    renderReminderControls();
    void refreshStorageRow();
    void refreshAiSection();
    void refreshStudyLearningSettings();
    void refreshStudyWorkload();
    if (settingsViewMode === "advanced") {
      renderVoiceSettings();
      void refreshLocalAi();
      void renderLocalAiModels();
    }
  }
});

studyWorkloadPreset.addEventListener("change", () => {
  const preset = studyWorkloadPreset.value as StudyWorkloadPreset;
  if (preset === "custom") return;
  renderStudyWorkload(STUDY_WORKLOAD_PRESETS[preset]);
});
for (const input of [
  studyMaxNew,
  studyMaxReviews,
  studyBuryNew,
  studyBuryReview,
]) {
  input.addEventListener("input", () => {
    studyWorkloadPreset.value = "custom";
  });
  input.addEventListener("change", () => {
    studyWorkloadPreset.value = "custom";
  });
}
localAiPrepare.addEventListener("click", () => void prepareLocalAi());
studyWorkloadSave.addEventListener("click", () => void saveStudyWorkload());
studyUnbury.addEventListener("click", () => {
  void (async () => {
    if (!currentUserId) return;
    try {
      const count = await unburySiblingCards(db, currentUserId);
      studyWorkloadStatus.textContent = tf("study_workload_unburied", {
        count,
      });
      await refresh(currentUserId);
    } catch (error) {
      studyWorkloadStatus.textContent = tf("study_workload_failed", {
        error: errorMessage(error),
      });
    }
  })();
});

openImportButton.addEventListener("click", () => {
  showImport();
  resetImport();
  showLibraryMode("add");
  importInput.focus();
});

for (const period of ["day", "week", "month"] as const) {
  document
    .getElementById(`stats-period-${period}`)
    ?.addEventListener("click", () => {
      setStatsPeriod(period);
      void refreshStats();
    });
}

importFile.addEventListener("change", async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  multiDraftController = null;
  try {
    const content = await file.text();
    prepareImportText(content, tf("file_loaded", { name: file.name }));
  } catch (error) {
    setImportStatus(
      tf("file_read_failed", { error: errorMessage(error) }),
      true,
    );
  }
});

importImage.addEventListener("change", () => {
  const names = [...(importImage.files ?? [])].map((file) => file.name);
  if (names.length > 0) {
    setImportStatus(tf("file_loaded", { name: names.join(", ") }));
  }
});

prepareImportButton.addEventListener("click", () => {
  multiDraftController = null;
  prepareImportText(importInput.value);
});

decomposeImageButton.addEventListener("click", () => {
  void runMaterialImport();
});

materialReviewElements.confirm.addEventListener("click", () => {
  void confirmMaterialReview();
});

materialReviewCancel.addEventListener("click", () => {
  showMaterialReview(null);
});

cancelImportButton.addEventListener("click", () => {
  resetImport();
  showDashboard();
});

skipImportDraftButton.addEventListener("click", () => {
  if (!multiDraftController || !currentUserId) return;
  const hasMore = multiDraftController.skip();
  if (!hasMore) {
    const { saved, skipped } = multiDraftController.state();
    const userId = currentUserId;
    resetImport();
    void refresh(userId).then(() => {
      showDashboard();
      setStatus(tf("import_batch_done", { saved, skipped }));
    });
    return;
  }
  const next = multiDraftController.current();
  if (next) renderImportDraft(next);
});

importDraftForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUserId) return;
  confirmImportButton.disabled = true;
  skipImportDraftButton.disabled = true;
  try {
    const draft = draftFromForm();
    const result = await confirmMobileImport(db, currentUserId, draft);

    if (multiDraftController) {
      const hasMore = multiDraftController.saveAndNext();
      if (hasMore) {
        const next = multiDraftController.current();
        if (next) renderImportDraft(next);
        setImportStatus(
          tf("token_saved", {
            title: result.token.title || result.token.slug,
          }),
        );
        return;
      }
      const { saved, skipped } = multiDraftController.state();
      resetImport();
      await refresh(currentUserId);
      showDashboard();
      setStatus(tf("import_batch_done", { saved, skipped }));
      return;
    }

    resetImport();
    await refresh(currentUserId);
    showDashboard();
    setStatus(
      tf("token_saved", { title: result.token.title || result.token.slug }),
    );
    // New cards are searchable by text immediately and by meaning shortly
    // after; nothing waits on the round trip.
    void runEmbeddingPass(false);
  } catch (error) {
    setImportStatus(tf("import_failed", { error: errorMessage(error) }), true);
  } finally {
    confirmImportButton.disabled = false;
    skipImportDraftButton.disabled = false;
  }
});

async function rateCurrentReview(rating: 1 | 2 | 3 | 4): Promise<boolean> {
  return finishRating(() => reviewSession.rate(rating));
}

/** One rating at a time: a tap on Next can race the auto-advance. */
let ratingInFlight = false;

async function finishRating(
  submit: () => Promise<MobileReviewRatingResult>,
): Promise<boolean> {
  if (ratingInFlight) return false;
  ratingInFlight = true;
  // A rated card may come back (a missed one within minutes): let it get
  // fresh options then, instead of the ones just seen.
  const ratedCardId = reviewSession.currentItem?.cardId;
  if (ratedCardId) choicePreparedCardIds.delete(ratedCardId);
  const sourceLink = reviewSession.currentPrompt?.sourceLink;
  for (const candidate of ratingButtons) candidate.disabled = true;
  reviewChoiceNext.disabled = true;
  reviewChoiceNextBottom.disabled = true;
  stopReviewButton.disabled = true;
  try {
    const result = await submit();
    clearEvaluationUi();
    // Voice mode is hands-free: a step that waits for a tap would stall it.
    const practice = voiceController.active
      ? null
      : academyPracticeLink(sourceLink, result.rating, t("source_open_lesson"));
    if (practice) {
      // „Sitzung beenden“ on the offer still shows the finished queue's summary.
      if (result.summary) {
        pendingSessionSummary = result.summary;
        lookAgain();
      }
      showAcademyPracticeOffer(practice, () => {
        // As during a rating: ending the session while the end-of-queue
        // offers load would let them replace the summary it shows.
        stopReviewButton.disabled = true;
        void continueAfterRating(result).finally(() => {
          stopReviewButton.disabled = false;
        });
      });
      return true;
    }
    return await continueAfterRating(result);
  } catch (error) {
    renderCurrentReview(tf("rating_failed", { error: errorMessage(error) }));
    reviewStatus.classList.add("error");
    return false;
  } finally {
    ratingInFlight = false;
    reviewChoiceNext.disabled = false;
    reviewChoiceNextBottom.disabled = false;
    stopReviewButton.disabled = false;
  }
}

/** The next card, or the end-of-queue offers once none is left. */
async function continueAfterRating(
  result: MobileReviewRatingResult,
): Promise<boolean> {
  if (result.summary) {
    await offerAfterQueueFromReview(result.summary);
    return false;
  }
  const blocking = result.blockedPrerequisites.length
    ? tf("prereqs_scheduled", {
        slugs: result.blockedPrerequisites.join(", "),
      })
    : "";
  void renderCurrentReview(
    tf("saved_next_due", {
      next: formatDateTime(result.nextDueAt),
      blocking,
    }),
  );
  return true;
}

/**
 * After a missed Academy card, before the next one (zam-os/zam#438): the
 * lesson opens in the browser on this tap only; „Weiter“ goes on.
 */
function showAcademyPracticeOffer(
  lesson: WebSourceLink,
  next: () => void,
): void {
  let continued = false;
  showReviewOffer({
    title: t("academy_practice_title"),
    body: t("academy_practice_body"),
    actions: [
      {
        label: t("academy_practice_open"),
        primary: true,
        onClick: () => {
          void openExternalLink(lesson.href, openUrl);
        },
      },
      {
        label: t("academy_practice_next"),
        onClick: () => {
          // One continuation per offer: a double tap must not skip a card.
          if (continued) return;
          continued = true;
          next();
        },
      },
    ],
  });
}

// The knowledge atlas on Fortschritt (ADR 2026-10-13, Decision 10): read
// only; a region's review goes through the same session as every review.
const atlas = createMobileAtlas(
  {
    lenses: element<HTMLElement>("atlas-lenses"),
    status: element<HTMLElement>("atlas-status"),
    outline: element<HTMLElement>("atlas-outline"),
    detail: element<HTMLElement>("atlas-detail"),
  },
  {
    source: kernelAtlasSource(db, () => currentUserId),
    t,
    tf,
    reviewRegion: async (tokenIds) => {
      if (!currentUserId) return false;
      const gate = await prepareReviewStart();
      if (gate === "handled") return true;
      if (gate === "blocked") {
        if (nav.currentRoot() === "app") showDashboard();
        return true;
      }
      const started = await reviewSession.start(currentUserId, { tokenIds });
      if (!started) return false;
      bonusIgnoredThisSession = false;
      await loadPreconditionCache(currentUserId);
      renderCurrentReview();
      return true;
    },
  },
);

// The habits on "Heute" (ADR 2026-12-22, plan phases 2 and 3).
const habitsShown = element<HTMLInputElement>("habits-shown");
const habitsPage = habitsElements();
wireExternalLink(habitsPage.why, openUrl);
const habits: HabitsController = createHabitsController({
  source: kernelHabitsSource(db, () => currentUserId, getLocale),
  locale: getLocale,
  errorMessage: (error, rhythm) => habitError(error, { t, tf }, rhythm),
  shown: {
    get: () => readHabitsShown(localStorage),
    set: (on) => writeHabitsShown(localStorage, on),
  },
  cleaningOffer: {
    get: () => readCleaningOfferShown(localStorage),
    set: (on) => writeCleaningOfferShown(localStorage, on),
  },
  habitOpen: (habitOpen) => void reminderNotes.note({ habitOpen }),
  paint: createHabitsPainter(
    habitsPage,
    { t, tf, locale: getLocale },
    () => habits,
  ),
});
habitsShown.addEventListener("change", () => {
  const on = habitsShown.checked;
  void toggleHabitsShown(on, {
    hasPairing: () => Boolean(currentPairing),
    isSchemaReady: () => remoteSchema.isReady(),
    isConnectionBusy: () => connectionCoordinator.isBusy(),
    isShown: () => readHabitsShown(localStorage),
    setShown: (next) => habits.setShown(next),
    refreshHabits: () => habits.refresh(),
    ensureSchema: () => remoteSchema.ensure(showUpgrade),
    refreshAfterUpgrade: async () => {
      if (currentUserId) await refresh(currentUserId);
      setRemoteOnline();
    },
    setOffline: setRemoteOffline,
    promptAuthRepair: (message) =>
      promptRepair(tf("token_expired_repair", { message })),
  });
});

startReviewButton.addEventListener("click", async () => {
  if (!currentUserId) return;
  startReviewButton.disabled = true;
  try {
    const gate = await prepareReviewStart();
    if (gate !== "start") {
      if (gate === "blocked") startReviewButton.disabled = false;
      return;
    }
    const started = await reviewSession.start(currentUserId);
    if (!started) {
      setStatus(t("no_due_cards"));
      await refresh(currentUserId);
      return;
    }
    bonusIgnoredThisSession = false;
    await loadPreconditionCache(currentUserId);
    renderCurrentReview();
  } catch (error) {
    setStatus(tf("session_start_failed", { error: errorMessage(error) }), true);
    startReviewButton.disabled = false;
  }
});

reviewAnswer.addEventListener("input", () => {
  if (voiceController.active) void pauseVoiceMode();
  reviewSession.updateDraftAnswer(reviewAnswer.value);
  setReviewStatus("");
});

discussionInput.addEventListener("input", () => {
  if (voiceController.active) void pauseVoiceMode();
  discussionSendButton.disabled =
    discussion.busy || !discussionInput.value.trim();
  setDiscussionStatus("");
});

discussionInput.addEventListener("keydown", (event) => {
  if (
    event.key !== "Enter" ||
    event.shiftKey ||
    event.isComposing ||
    discussionSendButton.disabled
  ) {
    return;
  }
  event.preventDefault();
  void sendDiscussionTurn();
});

discussionSendButton.addEventListener("click", () => {
  void sendDiscussionTurn();
});

toggleVoiceButton.addEventListener("click", async () => {
  toggleVoiceButton.disabled = true;
  try {
    if (voiceController.active) {
      await pauseVoiceMode();
      setReviewStatus(t("voice_paused_typing"));
    } else {
      startVoiceMode();
    }
  } catch (error) {
    setReviewStatus(
      tf("voice_pause_failed", { error: errorMessage(error) }),
      true,
    );
  } finally {
    toggleVoiceButton.disabled = false;
    updateVoiceButton();
  }
});

installVoiceDataButton.addEventListener("click", async () => {
  installVoiceDataButton.disabled = true;
  try {
    await invoke("voice_install_data");
    setReviewStatus(t("voice_data_opened"));
  } catch (error) {
    setReviewStatus(
      tf("voice_data_failed", { error: errorMessage(error) }),
      true,
    );
  } finally {
    installVoiceDataButton.disabled = false;
  }
});

revealAnswerButton.addEventListener("click", async () => {
  await pauseVoiceMode().catch(() => undefined);
  const isFlash = isFlashCard();
  try {
    if (!isFlash) {
      reviewSession.updateDraftAnswer(reviewAnswer.value);
    }
    reviewSession.reveal({ allowEmpty: isFlash });
    clearEvaluationUi();
    if (fastCheckShown || isFlash) {
      renderCurrentReview();
      return;
    }
    renderCurrentReview(t("evaluating_answer"));
    revealAnswerButton.disabled = true;
    await runSmartEvaluation();
  } catch {
    setReviewStatus(t("answer_required"), true);
    if (!isFlash) reviewAnswer.focus();
  } finally {
    revealAnswerButton.disabled = false;
  }
});

reviewCard.addEventListener("click", (event) => {
  if (!isFlashCard() || reviewSession.revealed) {
    return;
  }
  const target = event.target as HTMLElement | null;
  if (!target) return;
  if (
    target.closest(
      "button, a, input, textarea, #card-manage-menu, #card-edit-panel",
    )
  ) {
    return;
  }
  revealAnswerButton.click();
});

reviewModeFlash.addEventListener("click", () => {
  void switchReviewMode("flash");
});

reviewModeFeedback.addEventListener("click", () => {
  void switchReviewMode("answer_feedback");
});

reviewModeChoice.addEventListener("click", () => {
  void switchReviewMode("choice");
});

reviewModeAuto.addEventListener("click", () => {
  void switchReviewMode("auto");
});

studyLearningMode.addEventListener("change", syncAutoRecallPinVisibility);

reviewChoiceNext.addEventListener("click", () => {
  void submitCurrentChoice();
});
reviewChoiceNextBottom.addEventListener("click", () => {
  void submitCurrentChoice();
});
reviewChoiceAsk.addEventListener("click", openChoiceDiscussion);
reviewChoiceDispute.addEventListener("click", disputeCurrentChoice);
// Touching the result stops the auto-advance after a correct pick: the
// learner wants to read or act.
revealedAnswer.addEventListener("pointerdown", clearChoiceAdvance);

// A keyboard on the iPad: 1–9 pick an option while the options are open.
document.addEventListener("keydown", (event) => {
  if (
    reviewChoiceOptions.hidden ||
    reviewSession.choicePick ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey
  ) {
    return;
  }
  const target = event.target as HTMLElement | null;
  if (target?.closest("input, textarea, select")) return;
  const presentation = reviewSession.presentation;
  const index = Number(event.key) - 1;
  if (
    presentation?.format !== "choice" ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= presentation.choice.options.length
  ) {
    return;
  }
  event.preventDefault();
  pickChoice(index);
});

studyLearningSave.addEventListener("click", () => {
  void saveStudyLearningSettings();
});

for (const button of ratingButtons) {
  button.addEventListener("click", async () => {
    const rating = Number(button.dataset.rating) as 1 | 2 | 3 | 4;
    if (rating < 1 || rating > 4) return;
    await pauseVoiceMode().catch(() => undefined);
    await rateCurrentReview(rating);
  });
}

stopReviewButton.addEventListener("click", async () => {
  clearChoiceAdvance();
  stopReviewButton.disabled = true;
  try {
    await pauseVoiceMode();
    if (!reviewSession.active) {
      if (pendingSessionSummary) {
        renderSessionSummary(pendingSessionSummary);
      } else {
        showDashboard();
      }
      return;
    }
    renderSessionSummary(await reviewSession.finish());
    lookAgain();
  } catch (error) {
    setReviewStatus(
      tf("session_end_failed", { error: errorMessage(error) }),
      true,
    );
  } finally {
    stopReviewButton.disabled = false;
  }
});

backToQueueButton.addEventListener("click", async () => {
  if (!currentUserId) return;
  backToQueueButton.disabled = true;
  try {
    await refresh(currentUserId);
    showDashboard();
    openPendingImport();
  } catch (error) {
    setStatus(tf("queue_load_failed", { error: errorMessage(error) }), true);
  } finally {
    backToQueueButton.disabled = false;
  }
});

resyncButton.addEventListener("click", async () => {
  if (!currentUserId || connectionCoordinator.isBusy()) return;
  resyncButton.disabled = true;
  try {
    if (remoteStartupIncomplete) {
      await resumeRemoteStartup();
      return;
    }
    setStatus(t("syncing"));
    await synchronize((message) => setStatus(message, true));
    if ((await remoteSchema.ensure(showUpgrade)).status === "cancelled") return;
    await refresh(currentUserId);
    void habits.refresh();
    setRemoteOnline();
  } catch (error) {
    if (error instanceof SyncError && error.kind === "auth") {
      promptRepair(tf("token_expired_repair", { message: error.message }));
    } else {
      remoteDashboardRecoveryNeeded = true;
      connection.textContent = t("offline");
      connection.classList.add("offline");
      setStatus(tf("sync_failed", { error: errorMessage(error) }), true);
    }
  } finally {
    resyncButton.disabled = false;
  }
});

/**
 * Open the device-local library and show the app (ADR 2026-08-08).
 *
 * There is no upstream here, so nothing synchronizes and the connection chip
 * says where the library lives rather than claiming a sync state it cannot
 * have. `db_sync` refuses on a local database for exactly that reason.
 */
async function openLocalLibrary(setup: LocalSetup): Promise<void> {
  habits.forget();
  reviewSession.detach();
  remoteStartupIncomplete = false;
  remoteDashboardRecoveryNeeded = false;
  await remoteSchema.reset();
  currentUserId = setup.userId;
  currentPairing = null;
  learnerLocale = setup.locale;
  applyLocale(setup.locale);
  void refreshCloudEndpointsFromDb();
  // One learner owns a device-local library, so naming them says nothing.
  learner.hidden = true;
  // Nothing to synchronize with: offering the button would only produce
  // "database is local-only; nothing to sync" from the Rust side.
  resyncButton.hidden = true;
  connection.textContent = t("on_this_device");
  connection.classList.remove("offline");
  await refresh(setup.userId);
  await refreshStudyLearningSettings();
  await restoreReviewSession(setup.userId);
  nav.showTab("learn");
}

// ── Library ────────────────────────────────────────────────────────────────

/** The card whose detail view is open, or null while browsing. */
let openCard: LibraryEntry | null = null;
/** Debounce handle for the search field. */
let librarySearchTimer: number | undefined;
/** Total cards, so the result count can say "8 of 240". */
let libraryTotal = 0;

type LibraryMode = "browse" | "detail" | "add" | "curriculum";

function showLibraryMode(mode: LibraryMode): void {
  libraryBrowse.hidden = mode !== "browse";
  libraryDetail.hidden = mode !== "detail";
  libraryCurriculum.hidden = mode !== "curriculum";
  // A review list waiting for the learner's choices takes the add view's
  // place until it is confirmed or cancelled.
  const reviewing = materialState !== null;
  importDescText.hidden = mode !== "add" || reviewing;
  importEntry.hidden = mode !== "add" || reviewing;
  materialReview.hidden = mode !== "add" || !reviewing;
  if (mode !== "add") importDraftForm.hidden = true;
  // An armed delete belongs to the card that armed it; leaving the detail
  // view must not leave it primed for whichever card is opened next.
  disarmLibraryDelete?.();
}

function setCurriculumStatus(text: string, isError = false): void {
  curriculumStatus.textContent = text;
  curriculumStatus.classList.toggle("error", isError);
}

// ── ZAM Academy (ADR 2026-10-19 D4, D5) ─────────────────────────────────────
// Cells fetched on the learner's tap, for this session.
const academyTiles = new Map<string, BundledTile>();
const academyImports = new Map<string, {
  progress: ReturnType<typeof createCellImportProgress>;
  row: AcademyImportRow;
}>();

interface MobileAcademyItem {
  id: string;
  title: string;
  description: string;
  appUrl: string | null;
  version: string;
  items: number;
  held: boolean;
  newer: boolean;
  newItems: number;
  preview: boolean;
  entry?: AcademyCatalogEntry;
  entryAhead: boolean;
  facet: AcademyCellFacet;
}

let mobileAcademyItems: MobileAcademyItem[] = [];
let mobileAcademyTaxonomy: AcademyTaxonomy = DEFAULT_ACADEMY_TAXONOMY;
let mobileAcademyIndex: AcademyIndex | null = null;
let mobileAcademyEntries: AcademyCatalogEntry[] = [];
let mobileAcademySchool: string | null = null;
let mobileAcademyGrade: AcademyGradeFilter = null;
let mobileAcademySubject: string | null = null;
let mobileAcademyQuery = "";

async function openMobileAcademy(): Promise<void> {
  mobileAcademySchool = null;
  mobileAcademyGrade = null;
  mobileAcademySubject = null;
  mobileAcademyQuery = "";
  showImport();
  showLibraryMode("curriculum");
  curriculumBreadcrumb.replaceChildren();
  curriculumOptions.replaceChildren();
  curriculumStepTitle.textContent = t("academy_title");
  curriculumStepHint.textContent = t("academy_intro");
  await renderAcademyCells();
}

function mobileAcademyGradeLabel(
  key: number | typeof ACADEMY_GRADE_CROSS,
): string {
  return key === ACADEMY_GRADE_CROSS
    ? t("academy_grade_cross")
    : tf("academy_grade_single", { grade: key });
}

function renderMobileAcademyBreadcrumb(): void {
  curriculumBreadcrumb.replaceChildren();
  const crumbs: Array<{ label: string; onClick?: () => void }> = [];
  if (mobileAcademySchool) {
    const sName =
      mobileAcademyTaxonomy.schulen.find((s) => s.id === mobileAcademySchool)
        ?.name ?? t("academy_school_independent");
    crumbs.push({
      label: sName,
      onClick: () => {
        mobileAcademySchool = null;
        renderMobileAcademyView();
      },
    });
  }
  if (mobileAcademyGrade !== null) {
    crumbs.push({
      label: mobileAcademyGradeLabel(mobileAcademyGrade),
      onClick: () => {
        mobileAcademyGrade = null;
        mobileAcademySubject = null;
        renderMobileAcademyView();
      },
    });
  }
  if (mobileAcademySubject !== null) {
    const fName =
      mobileAcademyTaxonomy.faecher.find((f) => f.id === mobileAcademySubject)
        ?.name ?? t("academy_other_bucket");
    crumbs.push({
      label: fName,
      onClick: () => {
        mobileAcademySubject = null;
        renderMobileAcademyView();
      },
    });
  }
  for (const crumb of crumbs) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = crumb.label;
    if (crumb.onClick) chip.addEventListener("click", crumb.onClick);
    curriculumBreadcrumb.appendChild(chip);
  }
}

function renderMobileAcademyCard(item: MobileAcademyItem): HTMLElement {
  const card = document.createElement("section");
  card.className = "curriculum-cell-offer stack";
  const title = document.createElement("h3");
  title.className = "t-headline";
  title.textContent = item.title;

  const badgeParts: string[] = [];
  if (item.facet.schoolName) badgeParts.push(item.facet.schoolName);
  badgeParts.push(
    formatAcademyGrades(item.facet.grades, {
      gradeSingle: (n) => tf("academy_grade_single", { grade: n }),
      gradeRange: (range) => tf("academy_grade_range", { range }),
      crossGrade: t("academy_grade_cross"),
    }),
  );
  if (item.facet.subjectName) badgeParts.push(item.facet.subjectName);

  const sub = document.createElement("p");
  sub.className = "t-footnote";
  sub.textContent = badgeParts.join(" · ");

  const meta = document.createElement("p");
  meta.className = "t-footnote";
  const baseMeta = tf("academy_row_meta", {
    items: item.items,
    version: item.version,
  });
  meta.textContent =
    item.facet.lessons && item.facet.lessons > 0
      ? `${tf("academy_lessons_count", { lessons: item.facet.lessons })} · ${baseMeta}`
      : baseMeta;

  card.append(title);
  if (item.preview) card.append(academyPreviewLabel());
  card.append(sub, meta);

  if (item.appUrl) {
    const practise = document.createElement("a");
    practise.className = "btn";
    practise.href = item.appUrl;
    practise.target = "_blank";
    practise.rel = "noreferrer";
    practise.textContent = t("academy_practise");
    wireExternalLink(practise, openUrl);
    card.append(practise);
  }

  const action = document.createElement("button");
  action.type = "button";
  const { kind, label } = academyImportAction(item);
  action.className = kind === "taken" ? "btn" : "btn primary";
  action.disabled = kind === "taken" || academyImports.has(item.id);
  action.textContent = label;
  action.addEventListener("click", () => {
    void takeAcademyCell(item.id, item.entryAhead ? item.entry : undefined, {
      action,
      meta,
      held: item.held,
      collect: academyImportAction(item).kind === "collect",
      items: item.items,
    });
  });
  card.append(action);
  const importing = academyImports.get(item.id);
  if (importing) {
    importing.row = {
      action,
      meta,
      held: importing.row.held,
      collect: importing.row.collect,
      items: item.items,
    };
    card.append(importing.progress.element);
  }
  return card;
}

function renderMobileAcademyView(): void {
  renderMobileAcademyBreadcrumb();
  curriculumOptions.replaceChildren();

  // Persistent search input + school filter chips
  const search = document.createElement("input");
  search.type = "search";
  search.className = "input";
  search.placeholder = t("academy_search_placeholder");
  search.setAttribute("aria-label", t("academy_search_placeholder"));
  search.value = mobileAcademyQuery;
  search.addEventListener("input", () => {
    mobileAcademyQuery = search.value;
    renderMobileAcademyStageBody(stageBody);
  });
  curriculumOptions.append(search);

  const schoolOptions = buildAcademySchoolOptions(
    mobileAcademyItems,
    mobileAcademyTaxonomy,
  );
  if (schoolOptions.length > 1) {
    const chips = document.createElement("div");
    chips.className = "chip-row";
    const addSchoolChip = (id: string | null, label: string) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = mobileAcademySchool === id ? "chip active" : "chip";
      btn.setAttribute("aria-pressed", String(mobileAcademySchool === id));
      btn.textContent = label;
      btn.addEventListener("click", () => {
        mobileAcademySchool = mobileAcademySchool === id ? null : id;
        if (
          mobileAcademyGrade !== null &&
          filterAcademyCells(
            mobileAcademyItems,
            { school: mobileAcademySchool, grade: mobileAcademyGrade },
            mobileAcademyTaxonomy,
          ).length === 0
        ) {
          mobileAcademyGrade = null;
          mobileAcademySubject = null;
        }
        renderMobileAcademyView();
      });
      chips.append(btn);
    };
    addSchoolChip(null, t("academy_all_schools"));
    for (const opt of schoolOptions) {
      addSchoolChip(
        opt.id,
        `${opt.short ?? opt.name ?? t("academy_school_independent")} (${opt.total})`,
      );
    }
    curriculumOptions.append(chips);
  }

  const stageBody = document.createElement("div");
  stageBody.className = "stack";
  curriculumOptions.append(stageBody);
  renderMobileAcademyStageBody(stageBody);
}

function renderMobileAcademyStageBody(container: HTMLElement): void {
  container.replaceChildren();

  if (mobileAcademyQuery.trim()) {
    const matches = sortAcademyCellsForDisplay(
      filterAcademyCells(
        mobileAcademyItems,
        { school: mobileAcademySchool, query: mobileAcademyQuery },
        mobileAcademyTaxonomy,
      ),
      mobileAcademyTaxonomy,
    );
    if (matches.length === 0) {
      const note = document.createElement("p");
      note.className = "t-secondary";
      note.textContent = t("academy_no_matches");
      container.append(note);
      return;
    }
    for (const item of matches) container.append(renderMobileAcademyCard(item));
    return;
  }

  // Stage 1: Grade
  if (mobileAcademyGrade === null) {
    const grades = buildAcademyGradeTiles(
      mobileAcademyItems,
      mobileAcademyTaxonomy,
      mobileAcademySchool,
    );
    const list = document.createElement("div");
    list.className = "stack";
    for (const tile of grades) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "row";
      const countText = tf(
        tile.total === 1 ? "academy_pkg_count_one" : "academy_pkg_count_many",
        { count: tile.total },
      );
      const schools = tile.schools.length ? ` · ${tile.schools.join(", ")}` : "";
      btn.textContent = `${mobileAcademyGradeLabel(tile.key)} — ${countText}${schools}`;
      btn.addEventListener("click", () => {
        mobileAcademyGrade = tile.key;
        mobileAcademySubject = null;
        renderMobileAcademyView();
      });
      list.append(btn);
    }
    container.append(list);
    return;
  }

  // Stage 2: Subject
  if (mobileAcademySubject === null) {
    const subjects = buildAcademySubjectTiles(
      mobileAcademyItems,
      mobileAcademyTaxonomy,
      { school: mobileAcademySchool, grade: mobileAcademyGrade },
    );
    const list = document.createElement("div");
    list.className = "stack";
    for (const tile of subjects) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "row";
      const countText = tf(
        tile.total === 1 ? "academy_pkg_count_one" : "academy_pkg_count_many",
        { count: tile.total },
      );
      const schools = tile.schools
        .map((s) =>
          s.combinationGlyph
            ? `${s.short} (${s.combinationGlyph})`
            : s.combination
              ? `${s.short} (${s.combination})`
              : s.short,
        )
        .join(", ");
      btn.textContent = `${tile.name ?? t("academy_other_bucket")} — ${countText}${schools ? ` · ${schools}` : ""}`;
      btn.addEventListener("click", () => {
        mobileAcademySubject = tile.id;
        renderMobileAcademyView();
      });
      list.append(btn);
    }
    container.append(list);
    return;
  }

  // Stage 3: Packages (matching grade + subject + optional school)
  const matches = sortAcademyCellsForDisplay(
    filterAcademyCells(
      mobileAcademyItems,
      {
        school: mobileAcademySchool,
        grade: mobileAcademyGrade,
        subject: mobileAcademySubject,
      },
      mobileAcademyTaxonomy,
    ),
    mobileAcademyTaxonomy,
  );
  for (const item of matches) container.append(renderMobileAcademyCard(item));
}

async function renderAcademyCells(refreshRemote = true): Promise<void> {
  if (!currentUserId) return;
  let offline = false;
  if (refreshRemote) {
    setCurriculumStatus(t("academy_loading"));
    // Fetch only the two lightweight index files in parallel — never every cell.json.
    const [catalogResult, indexResult] = await Promise.allSettled([
      fetchMobileAcademyCatalog(),
      fetchMobileAcademyIndex(),
    ]);
    if (catalogResult.status === "fulfilled") {
      mobileAcademyEntries = catalogResult.value.cells;
    } else {
      offline = true;
    }
    if (indexResult.status === "fulfilled") {
      mobileAcademyIndex = indexResult.value;
    }
  }

  const entries = mobileAcademyEntries;
  const tileOf = (id: string): BundledTile | undefined => {
    const compiled = BUNDLED_TILES[id];
    const fetched = academyTiles.get(id);
    if (!fetched) return compiled;
    if (!compiled) return fetched;
    return compareTileVersions(String(fetched.version), String(compiled.version)) === 1
      ? fetched
      : compiled;
  };
  const ids = [
    ...new Set([
      ...Object.keys(BUNDLED_TILES).filter((id) => id.startsWith("zam-academy:")),
      ...entries.map((entry) => entry.id),
    ]),
  ].sort();
  const tiles = ids
    .map(tileOf)
    .filter((tile): tile is BundledTile => tile !== undefined);
  const statuses = await getBundledCellsWithStatus(
    db,
    currentUserId,
    tiles.map(bundledCellInfoForTile),
    tileOf,
  );
  const statusById = new Map(statuses.map((s) => [s.id, s]));
  const entryById = new Map(entries.map((e) => [e.id, e]));
  const installed = await installedAcademyCells(db, currentUserId);

  const rawItems: Array<Omit<MobileAcademyItem, "facet">> = [];
  for (const id of ids) {
    const tile = tileOf(id);
    const entry = entryById.get(id);
    if (!tile && !entry) continue;
    const entryAhead =
      entry !== undefined &&
      (!tile || compareTileVersions(entry.version, String(tile.version)) === 1);
    const version = entryAhead ? entry.version : String(tile?.version);
    const items = entryAhead
      ? entry.items
      : (tile?.atoms.reduce((n, atom) => n + atom.practice_items.length, 0) ?? 0);
    const local = installed.get(id);
    const heldVersion = local?.version ?? null;
    const localAhead = local && compareTileVersions(local.version, version) === 1;
    const held = tile
      ? (statusById.get(id)?.enrolled ?? false)
      : heldVersion !== null &&
        (await userHoldsAcademyAppCards(db, currentUserId, entry?.appUrl));
    const newer = held && compareTileVersions(version, heldVersion) === 1;
    // Either source is enough, as in the CLI's `academy-list`: a label one
    // release too long does no harm, a missing one says the content was
    // reviewed.
    const preview =
      entry?.preview === true || statusById.get(id)?.preview === true;

    rawItems.push({
      id,
      title: entry?.title ?? tile?.title ?? id,
      description: entry?.description ?? tile?.description ?? "",
      appUrl: entry?.appUrl ?? null,
      version: localAhead ? local.version : version,
      items: localAhead ? local.items : items,
      held,
      newer,
      newItems: local?.newItems ?? 0,
      preview,
      entry,
      entryAhead,
    });
  }

  const enriched = enrichAcademyCells(rawItems, mobileAcademyIndex, tileOf);
  mobileAcademyTaxonomy = enriched.taxonomy;
  mobileAcademyItems = enriched.cells;
  renderMobileAcademyView();
  setCurriculumStatus(offline ? t("academy_offline") : "");
}

async function takeAcademyCell(
  id: string,
  entry: AcademyCatalogEntry | undefined,
  row: AcademyImportRow,
): Promise<void> {
  if (!currentUserId || academyImports.has(id)) return;
  const { action } = row;
  const userId = currentUserId;
  action.disabled = true;
  const progress = createCellImportProgress((key, counts) => tf(key, counts));
  const importing = { progress, row };
  academyImports.set(id, importing);
  action.parentElement?.append(progress.element);
  setCurriculumStatus("");
  try {
    // Download only the one tapped cell on demand. The bundle stands in only
    // if it is that version or newer.
    if (
      !row.collect &&
      entry &&
      !bundleStandsIn(entry, BUNDLED_TILES[id]?.version) &&
      String(academyTiles.get(id)?.version) !== entry.version
    ) {
      try {
        academyTiles.set(id, await fetchMobileAcademyCell(entry));
      } catch (error) {
        if (!bundleStandsIn(entry, BUNDLED_TILES[id]?.version)) {
          throw new Error(
            tf("academy_cell_failed", {
              version: entry.version,
              error: errorMessage(error),
            }),
          );
        }
      }
    }
    const result = row.collect
      ? await collectAcademyCards(db, userId, id, progress.update)
      : await enrolBundledCell(db, userId, id, {
          resolveTile: (id) => academyTiles.get(id),
          onProgress: progress.update,
        });
    const saved = (await installedAcademyCells(db, userId, id)).get(id);
    const version = saved?.version ?? "";
    const newItems = saved?.newItems ?? 0;
    progress.finish();
    academyImports.delete(id);
    setCurriculumStatus(
      completeAcademyImportRow(importing.row, {
        version,
        newItems,
        name: entry?.title ?? tileTitle(id),
        cardsCreated: result.cardsCreated,
      }),
    );
    progress.remove();
    const item = mobileAcademyItems.find((rowItem) => rowItem.id === id);
    if (item) {
      item.held = true;
      item.newer = false;
      item.newItems = newItems;
      if (version) item.version = version;
    }
    // The saved version is known already; do not fetch the whole Academy
    // again before showing completion.
    await Promise.all([refreshBundledCells(), refresh(userId)]).catch((error) =>
      console.error("academy: refresh after enrol failed", error),
    );
  } catch (error) {
    academyImports.delete(id);
    progress.remove();
    setCurriculumStatus(tf("library_failed", { error: errorMessage(error) }), true);
    importing.row.action.disabled = false;
  }
}

function tileTitle(id: string): string {
  const tile = academyTiles.get(id) ?? BUNDLED_TILES[id];
  return tile?.title ?? id;
}

function renderLibrary(entries: LibraryEntry[]): void {
  libraryList.replaceChildren();
  for (const entry of entries) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "row";

    const text = document.createElement("span");
    text.className = "row-text";
    const title = document.createElement("span");
    title.textContent = entry.title || entry.slug;
    const meta = document.createElement("span");
    meta.className = "t-footnote";
    meta.textContent = isDraftEntry(entry)
      ? t("library_draft_note")
      : entry.paused
        ? t("library_paused_note")
        : entry.domain || t("no_domain");
    text.append(title, meta);

    const chevron = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    chevron.setAttribute("class", "row-chevron");
    chevron.setAttribute("viewBox", "0 0 8 14");
    chevron.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M1 1l6 6-6 6");
    chevron.append(path);

    button.append(text, chevron);
    button.addEventListener("click", () => openLibraryDetail(entry));
    item.append(button);
    libraryList.append(item);
  }

  libraryList.hidden = entries.length === 0;
  libraryEmpty.hidden = entries.length > 0;
  libraryEmpty.textContent =
    libraryTotal === 0 ? t("library_none_yet") : t("library_no_hits");
  libraryCount.textContent =
    entries.length > 0
      ? tf("library_count", { n: entries.length, total: libraryTotal })
      : "";
}

function renderBundledCells(cells: BundledCellStatus[]): void {
  bundledCellsList.replaceChildren();
  const activeCells = cells.filter((cell) => cell.enrolled);
  bundledCellsStatus.classList.remove("error");
  bundledCellsStatus.textContent =
    activeCells.length === 0 ? t("learning_paths_none_active") : "";
  for (const cell of activeCells) {
    const card = document.createElement("div");
    card.className = "card stack";

    const title = document.createElement("p");
    title.className = "t-headline";
    title.textContent = cell.title;

    const grade = document.createElement("p");
    grade.className = "t-footnote";
    grade.textContent = `${cell.gradeLabel} · ${tf("learning_path_atoms", {
      n: cell.inScopeAtomIds.length,
    })}`;

    const description = document.createElement("p");
    description.className = "t-secondary";
    description.textContent = cell.description;

    // Active paths only; enrolling happens in ZAM Academy.
    const action = document.createElement("button");
    action.type = "button";
    action.className = "btn";
    action.disabled = true;
    action.textContent = t("learning_path_active");

    card.append(title);
    if (cell.preview) card.append(academyPreviewLabel());
    card.append(grade, description, action);
    bundledCellsList.appendChild(card);
  }
}

async function refreshBundledCells(): Promise<void> {
  if (!currentUserId) return;
  try {
    renderBundledCells(await getBundledCellsWithStatus(db, currentUserId));
  } catch (error) {
    bundledCellsList.replaceChildren();
    bundledCellsStatus.textContent = tf("library_failed", {
      error: errorMessage(error),
    });
    bundledCellsStatus.classList.add("error");
  }
}

async function refreshLibrary(): Promise<void> {
  if (!currentUserId) return;
  await refreshBundledCells();
  const query = librarySearch.value.trim();
  try {
    libraryTotal = (await listLibrary(db, currentUserId)).length;
    const entries = query
      ? await searchLibrary(db, currentUserId, query)
      : await listLibrary(db, currentUserId);
    renderLibrary(entries);
  } catch (error) {
    libraryList.replaceChildren();
    libraryEmpty.hidden = false;
    libraryEmpty.textContent = tf("library_failed", {
      error: errorMessage(error),
    });
  }
}

function openLibraryDetail(entry: LibraryEntry): void {
  openCard = entry;
  detailTitle.value = entry.title || "";
  detailQuestion.value = entry.question ?? "";
  detailConcept.value = entry.concept;
  detailDomain.value = entry.domain;
  detailPauseButton.textContent = entry.paused
    ? t("library_resume")
    : t("library_pause");
  detailPublishButton.hidden = !isDraftEntry(entry);
  detailStatus.textContent = isDraftEntry(entry) ? t("library_draft_note") : "";
  detailStatus.classList.remove("error");
  showLibraryMode("detail");
}

function setDetailStatus(text: string, isError = false): void {
  detailStatus.textContent = text;
  detailStatus.classList.toggle("error", isError);
}

librarySearch.addEventListener("input", () => {
  // Debounced because a keystroke can cost an embedding request.
  window.clearTimeout(librarySearchTimer);
  librarySearchTimer = window.setTimeout(() => void refreshLibrary(), 250);
});

openAcademyButton.addEventListener("click", () => {
  void openMobileAcademy();
});

curriculumBackButton.addEventListener("click", () => {
  if (mobileAcademyQuery.trim()) {
    mobileAcademyQuery = "";
    renderMobileAcademyView();
    return;
  }
  if (mobileAcademySubject !== null) {
    mobileAcademySubject = null;
    renderMobileAcademyView();
    return;
  }
  if (mobileAcademyGrade !== null) {
    mobileAcademyGrade = null;
    renderMobileAcademyView();
    return;
  }
  showLibraryMode("browse");
  void refreshLibrary();
});

libraryAddButton.addEventListener("click", () => {
  resetImport();
  showLibraryMode("add");
  importInput.focus();
});

libraryBackButton.addEventListener("click", () => {
  openCard = null;
  showLibraryMode("browse");
  void refreshLibrary();
});

detailSaveButton.addEventListener("click", async () => {
  if (!openCard) return;
  detailSaveButton.disabled = true;
  try {
    await saveCardEdit(db, openCard.tokenId, {
      title: detailTitle.value.trim(),
      question: detailQuestion.value.trim() || null,
      concept: detailConcept.value.trim(),
      domain: detailDomain.value.trim(),
    });
    setDetailStatus(t("library_saved"));
    // The wording changed, so the stored vector no longer describes it.
    void runEmbeddingPass(false);
    if (currentUserId) await refresh(currentUserId);
  } catch (error) {
    setDetailStatus(tf("library_failed", { error: errorMessage(error) }), true);
  } finally {
    detailSaveButton.disabled = false;
  }
});

detailPublishButton.addEventListener("click", async () => {
  if (!openCard) return;
  detailPublishButton.disabled = true;
  try {
    await publishLibraryCard(db, openCard.tokenId, {
      title: detailTitle.value.trim(),
      question: detailQuestion.value.trim() || null,
      concept: detailConcept.value.trim(),
      domain: detailDomain.value.trim(),
    });
    openCard = { ...openCard, editorialState: "published" };
    detailPublishButton.hidden = true;
    setDetailStatus(t("library_published"));
    if (currentUserId) await refresh(currentUserId);
  } catch (error) {
    setDetailStatus(
      tf("library_publish_blocked", { error: errorMessage(error) }),
      true,
    );
  } finally {
    detailPublishButton.disabled = false;
  }
});

detailPauseButton.addEventListener("click", async () => {
  if (!openCard || !currentUserId) return;
  detailPauseButton.disabled = true;
  try {
    if (openCard.paused) {
      await resumeCard(db, openCard.tokenId, currentUserId);
    } else {
      await pauseCard(db, openCard.tokenId, currentUserId);
    }
    openCard = { ...openCard, paused: !openCard.paused };
    detailPauseButton.textContent = openCard.paused
      ? t("library_resume")
      : t("library_pause");
    await refresh(currentUserId);
    setDetailStatus("");
  } catch (error) {
    setDetailStatus(tf("library_failed", { error: errorMessage(error) }), true);
  } finally {
    detailPauseButton.disabled = false;
  }
});

// Deleting takes the review history with it, so it is worth one question —
// asked by arming the button, because `window.confirm` never appears here.
disarmLibraryDelete = armDestructive(
  detailDeleteButton,
  t("library_delete_confirm"),
  async () => {
    if (!openCard || !currentUserId) return;
    try {
      await removeCard(db, openCard.tokenId, currentUserId);
      openCard = null;
      showLibraryMode("browse");
      await refreshLibrary();
      await refresh(currentUserId);
      setStatus(t("library_deleted"));
    } catch (error) {
      setDetailStatus(
        tf("library_failed", { error: errorMessage(error) }),
        true,
      );
    }
  },
);

function setAiStatus(text: string, isError = false): void {
  aiStatus.textContent = text;
  aiStatus.classList.toggle("error", isError);
}

/* ── Managing cloud endpoints by hand ────────────────────────────────────── */

/** The endpoint currently open in the form; null while adding a new one. */
let editingEndpointId: string | null = null;

function setEndpointsStatus(text: string, isError = false): void {
  endpointsStatus.textContent = text;
  endpointsStatus.classList.toggle("error", isError);
}

function endpointErrorMessage(code: EndpointError): string {
  return t(`endpoint_err_${code}`);
}

/** Which capabilities a row claims, as a short human line. */
function capabilitySummary(row: ManagedEndpoint): string {
  const claimed = ENDPOINT_CAPABILITIES.filter(
    (cap) => row.capabilities?.[cap],
  ).map((cap) => t(`cap_${cap}_short`));
  return claimed.length > 0 ? claimed.join(" · ") : t("endpoint_no_capability");
}

async function refreshEndpoints(): Promise<void> {
  const rows = await listEndpoints(db);
  endpointsList.replaceChildren();
  endpointsEmpty.hidden = rows.length > 0;

  rows.forEach((row, index) => {
    const item = document.createElement("li");
    item.className = "row";

    const open = document.createElement("button");
    open.type = "button";
    open.className = "row-text endpoint-open";
    const title = document.createElement("span");
    title.className = "t-body";
    title.textContent = `${row.label} · ${row.model}`;
    const detail = document.createElement("span");
    detail.className = "t-footnote";
    detail.textContent = capabilitySummary(row);
    open.append(title, detail);
    open.addEventListener("click", () => {
      openEndpointForm(row);
    });

    // Up and down rather than drag: a drag on a list row fights the scroll
    // gesture, and the list is short enough that two taps win.
    const up = document.createElement("button");
    up.type = "button";
    up.className = "btn icon";
    up.textContent = "↑";
    up.disabled = index === 0;
    up.setAttribute("aria-label", t("endpoint_move_up"));
    up.addEventListener("click", async () => {
      await moveEndpoint(db, row.id, "up");
      await refreshEndpoints();
    });

    const down = document.createElement("button");
    down.type = "button";
    down.className = "btn icon";
    down.textContent = "↓";
    down.disabled = index === rows.length - 1;
    down.setAttribute("aria-label", t("endpoint_move_down"));
    down.addEventListener("click", async () => {
      await moveEndpoint(db, row.id, "down");
      await refreshEndpoints();
    });

    item.append(open, up, down);
    endpointsList.append(item);
  });
}

function openEndpointForm(row?: ManagedEndpoint): void {
  editingEndpointId = row?.id ?? null;
  endpointLabelInput.value = row?.label ?? "";
  endpointUrlInput.value = row?.url ?? "";
  endpointModelInput.value = row?.model ?? "";
  // Never echo a stored key back into the field; leaving it blank keeps the
  // one already saved, the same bargain the OpenRouter card makes.
  endpointKeyInput.value = "";
  endpointKeyInput.placeholder = row?.apiKey ? "••••••••" : "";
  for (const cap of ENDPOINT_CAPABILITIES) {
    capabilityInputs[cap].checked = row
      ? Boolean(row.capabilities?.[cap])
      : cap === "text";
  }
  endpointDeleteButton.classList.toggle("hidden", !row);
  endpointForm.classList.remove("hidden");
  endpointAddButton.classList.add("hidden");
  setEndpointsStatus("");
  endpointLabelInput.focus();
}

function closeEndpointForm(): void {
  editingEndpointId = null;
  endpointForm.classList.add("hidden");
  endpointAddButton.classList.remove("hidden");
  disarmEndpointDelete?.();
}

function readCapabilityDraft(): Record<string, boolean> {
  const capabilities: Record<string, boolean> = {};
  for (const cap of ENDPOINT_CAPABILITIES) {
    capabilities[cap] = capabilityInputs[cap].checked;
  }
  return capabilities;
}

/** The key a save should carry: what was typed, or the one already stored. */
async function endpointKeyForSave(): Promise<string> {
  const typed = endpointKeyInput.value.trim();
  if (typed || !editingEndpointId) return typed;
  const rows = await listEndpoints(db);
  return rows.find((row) => row.id === editingEndpointId)?.apiKey ?? "";
}

endpointsToggle.addEventListener("click", async () => {
  const open = !endpointsPanel.classList.contains("hidden");
  endpointsPanel.classList.toggle("hidden", open);
  endpointsToggle.setAttribute("aria-expanded", String(!open));
  if (!open) await refreshEndpoints();
});

endpointAddButton.addEventListener("click", () => {
  openEndpointForm();
});

endpointCancelButton.addEventListener("click", () => {
  closeEndpointForm();
});

endpointCheckButton.addEventListener("click", async () => {
  endpointCheckButton.disabled = true;
  setEndpointsStatus(t("endpoint_checking"));
  try {
    const result = await checkEndpoint({
      url: endpointUrlInput.value,
      apiKey: await endpointKeyForSave(),
    });
    if (result.ok) {
      setEndpointsStatus(t("endpoint_check_ok"));
    } else if (result.status === 401 || result.status === 403) {
      setEndpointsStatus(t("endpoint_check_rejected"), true);
    } else if (result.status) {
      setEndpointsStatus(
        tf("endpoint_check_status", { status: result.status }),
        true,
      );
    } else {
      setEndpointsStatus(t("endpoint_check_unreachable"), true);
    }
  } finally {
    endpointCheckButton.disabled = false;
  }
});

endpointSaveButton.addEventListener("click", async () => {
  endpointSaveButton.disabled = true;
  try {
    const result = await saveEndpoint(db, {
      ...(editingEndpointId ? { id: editingEndpointId } : {}),
      label: endpointLabelInput.value,
      url: endpointUrlInput.value,
      model: endpointModelInput.value,
      apiKey: await endpointKeyForSave(),
      capabilities: readCapabilityDraft(),
    });
    if (!result.ok) {
      setEndpointsStatus(
        endpointErrorMessage(result.error ?? "empty_url"),
        true,
      );
      return;
    }
    closeEndpointForm();
    await refreshEndpoints();
    await refreshAiSection();
    await refreshCloudEndpointsFromDb();
    await refreshStudyLearningSettings();
    setEndpointsStatus(t("endpoint_saved"));
  } catch (error) {
    setEndpointsStatus(errorMessage(error), true);
  } finally {
    endpointSaveButton.disabled = false;
  }
});

disarmEndpointDelete = armDestructive(
  endpointDeleteButton,
  t("endpoint_delete_confirm"),
  async () => {
    if (!editingEndpointId) return;
    await removeEndpoint(db, editingEndpointId);
    closeEndpointForm();
    await refreshEndpoints();
    await refreshAiSection();
    await refreshCloudEndpointsFromDb();
    await refreshStudyLearningSettings();
    setEndpointsStatus(t("endpoint_removed"));
  },
);

/**
 * Paint the AI section from what is actually registered in the database.
 *
 * A stored key is not a question worth asking again. While one is present the
 * field is removed rather than blanked: an empty password box sitting under
 * the word "Connected" reads as *your key is missing*, and the only thing a
 * connected learner normally wants here is a different model. `ai-change-key`
 * brings the field back for the one case that needs it.
 */
async function refreshAiSection(): Promise<void> {
  let label: string | null = null;
  let model: string | null = null;
  try {
    // Prefer the live chain model so the select matches what evaluation uses.
    const chain = await resolveMobileCloudChain(db, "text");
    model = chain?.model ?? null;
    label = await connectedCloudLabel(db);
  } catch {
    label = null;
  }
  aiConnected = Boolean(label);
  ensureAiModelOptions(model);
  aiState.textContent = label ? tf("ai_connected", { label }) : t("ai_none");
  aiDisconnectButton.hidden = !label;
  aiKeyInput.value = "";
  aiKeyInput.placeholder = "sk-or-…";
  showAiKeyField(!label);
  aiChangeKeyButton.classList.toggle("hidden", !label);
  // The paragraph explains what a key buys. Once there is one, it is answered
  // copy taking up the space the model row wants.
  aiDesc.classList.toggle("hidden", Boolean(label));
  aiGetKeyButton.classList.toggle("hidden", Boolean(label));
  // Connected: the button mostly switches models (key optional). First time:
  // it must paste a key.
  aiConnectButton.textContent = label ? t("ai_apply") : t("ai_connect");
}

/** Show or hide the key field; hiding it also clears whatever was typed. */
function showAiKeyField(visible: boolean): void {
  aiKeyField.classList.toggle("hidden", !visible);
  if (!visible) aiKeyInput.value = "";
}

/**
 * Embed whatever is outstanding, without ever getting in the way.
 *
 * Search works without this — full text always does — so a failure here is a
 * line in Settings, never a dialog and never a blocked import.
 */
async function runEmbeddingPass(report: boolean): Promise<void> {
  if (report) setAiStatus(t("ai_embed_running"));
  try {
    const result = await embedInBackground(db);
    if (!report) return;
    if (result.error) {
      setAiStatus(tf("ai_embed_failed", { error: result.error }), true);
    } else if (result.embedded > 0) {
      setAiStatus(tf("ai_embed_done", { n: result.embedded }));
    } else {
      setAiStatus("");
    }
  } catch (error) {
    if (report) {
      setAiStatus(tf("ai_embed_failed", { error: errorMessage(error) }), true);
    }
  }
}

/** Translate a connect failure into something the learner can act on. */
function aiErrorMessage(code: string): string {
  if (code === "empty") return t("ai_err_empty");
  if (code === "empty_model") return t("ai_err_empty_model");
  if (code === "rejected") return t("ai_err_rejected");
  if (code === "unreachable") return t("ai_err_unreachable");
  return tf("ai_err_other", { code });
}

aiConnectButton.addEventListener("click", async () => {
  aiConnectButton.disabled = true;
  const model = selectedModelId();
  const wasConnected = aiConnected;
  setAiStatus(t("ai_checking"));
  try {
    // Empty key is fine when already connected: connectCloudModel reuses the
    // stored key so switching models is one tap, not a re-paste.
    const result = await connectCloudModel(db, aiKeyInput.value, { model });
    if (!result.ok) {
      setAiStatus(aiErrorMessage(result.error ?? "rejected"), true);
      return;
    }
    await refreshAiSection();
    await refreshCloudEndpointsFromDb();
    if (wasConnected) {
      setAiStatus(tf("ai_model_updated", { model }));
    } else {
      setAiStatus(
        tf("ai_connected_msg", { min: OPENROUTER_PROVIDER.minTopUpUsd }),
      );
      await refreshStudyLearningSettings();
      // Cards that existed before the key did are the ones a learner will
      // search for first, so start on them straight away.
      void runEmbeddingPass(true);
    }
  } catch (error) {
    setAiStatus(errorMessage(error), true);
  } finally {
    aiConnectButton.disabled = false;
  }
});

aiDisconnectButton.addEventListener("click", async () => {
  await disconnectCloudModel(db);
  await refreshAiSection();
  await refreshCloudEndpointsFromDb();
  await refreshStudyLearningSettings();
  setAiStatus("");
});

aiChangeKeyButton.addEventListener("click", () => {
  showAiKeyField(true);
  aiChangeKeyButton.classList.add("hidden");
  // The way back out is the "Get a key" link, which only makes sense again
  // once someone is actually looking for a key.
  aiGetKeyButton.classList.remove("hidden");
  aiKeyInput.focus();
  setAiStatus(t("ai_change_key_hint"));
});

aiGetKeyButton.addEventListener("click", () => {
  // ZAM never creates the account or the key — it only points at the page.
  void openExternalLink(OPENROUTER_PROVIDER.keysUrl, openUrl);
});

// ── Multi-device upgrade ───────────────────────────────────────────────────

function setUpgradeStatus(text: string, isError = false): void {
  upgradeStatus.textContent = text;
  upgradeStatus.classList.toggle("error", isError);
}

/**
 * Move this device's library onto a server database.
 *
 * The Rust shell owns exactly one connection, so switching means closing the
 * local one and opening the remote — and on any failure, opening the local
 * one again. `upgradeToServerDatabase` owns that ordering; this function only
 * supplies the two open calls and translates the outcome.
 */
async function runUpgrade(replaceRemote: boolean): Promise<void> {
  if (currentPairing) {
    setUpgradeStatus(t("upgrade_already"), true);
    return;
  }
  if (connectionCoordinator.isBusy()) {
    setUpgradeStatus(t("upgrade_busy"), true);
    return;
  }
  const url = upgradeUrl.value.trim();
  const token = upgradeToken.value.trim();
  if (!url || !token) {
    setUpgradeStatus(t("ai_err_empty"), true);
    return;
  }

  upgradeStartButton.disabled = true;
  upgradeReplaceButton.disabled = true;
  try {
    const runResult = await connectionCoordinator.run("manual", async (turn) => {
      if (currentPairing) {
        setUpgradeStatus(t("upgrade_already"), true);
        return;
      }
      const result = await upgradeToServerDatabase(
        {
          local: db,
          describeLocal: () => invoke<DatabaseDescription>("db_describe"),
          async openRemote(remoteUrl, authToken) {
            habits.forget();
            await remoteSchema.reset();
            await invoke("db_close");
            await invoke("db_open", { syncUrl: remoteUrl, authToken });
            return db;
          },
          async reopenLocal() {
            await remoteSchema.reset();
            await invoke("db_close");
            await invoke("db_open", {});
            return db;
          },
        },
        {
          url,
          authToken: token,
          replaceRemote,
          // `upgrade_done` is a `tf` template with an {n}; the count only exists
          // after the call returns, so the final message is set below.
          onProgress: ({ stage }) => {
            if (stage !== "done") setUpgradeStatus(t(`upgrade_${stage}`));
          },
        },
      );
      if (turn.isSuperseded()) return;

      if (!result.ok) {
        if (result.error === REMOTE_NOT_EMPTY) {
          setUpgradeStatus(t("upgrade_not_empty"), true);
          upgradeReplaceButton.hidden = false;
        } else if (result.error === SOURCE_NOT_LOCAL) {
          setUpgradeStatus(t("upgrade_not_local"), true);
        } else {
          setUpgradeStatus(
            tf("upgrade_failed", { error: result.error ?? "" }),
            true,
          );
        }
        return;
      }

      // Store the pairing only now: it is what makes the switch survive a
      // restart, and storing it before the transfer worked would strand the
      // learner on an empty server database.
      const userId = result.userId ?? currentUserId ?? "me";
      const payload: ZamPairPayloadV1 = {
        type: ZAM_PAIR_TYPE,
        version: ZAM_PAIR_VERSION,
        createdAt: new Date().toISOString(),
        database: { url, token },
        learner: { userId },
        settings: { locale: learnerLocale ?? navigator.language },
      };

      let pairingStored = true;
      try {
        await invoke("pairing_save", {
          payload: serializeZamPairPayload(payload),
        });
      } catch {
        // The transfer already succeeded and this session is on the server
        // database, so reporting "the move failed" would be the opposite of the
        // truth. What is missing is only the *persistence* of the switch — and
        // the keychain is known to refuse on unsigned builds (OSStatus -34018),
        // so say precisely that instead.
        pairingStored = false;
      }

      // Commit point: once the transfer succeeded, reflect the server library
      // immediately even if anything else ran behind this turn.
      currentPairing = payload;
      currentUserId = userId;
      if (turn.isSuperseded()) return;

      // Without these the session still believes it is device-local: the
      // "already on a server database" guard stays dead, and a second run would
      // snapshot the remote into itself.
      upgradeReplaceButton.hidden = true;
      upgradeUrl.value = "";
      upgradeToken.value = "";
      setUpgradeStatus(
        pairingStored
          ? tf("upgrade_done", { n: result.transferred ?? 0 })
          : tf("upgrade_done_unsaved", { n: result.transferred ?? 0 }),
        !pairingStored,
      );
      resyncButton.hidden = false;
      learner.hidden = false;
      learner.textContent = userId;
      remoteStartupIncomplete = false;
      setRemoteOnline();
      remoteSchema.markReady();
      await refresh(userId);
      void habits.refresh();
      void refreshStorageRow();
    });
    if (runResult.status === "skipped" && runResult.reason === "busy") {
      setUpgradeStatus(t("upgrade_busy"), true);
    }
  } catch (error) {
    setUpgradeStatus(
      tf("upgrade_failed", { error: errorMessage(error) }),
      true,
    );
  } finally {
    upgradeStartButton.disabled = false;
    upgradeReplaceButton.disabled = false;
  }
}

upgradeStartButton.addEventListener("click", () => void runUpgrade(false));
upgradeReplaceButton.addEventListener("click", () => void runUpgrade(true));

/** Run the first run the wizard collected, then open what it produced. */
async function startOnThisDevice(choices: SetupChoices): Promise<void> {
  if (connectionCoordinator.isManualBusy()) return;
  await connectionCoordinator.run("manual", async (turn) => {
    await remoteSchema.reset();
    if (turn.isSuperseded()) return;
    await invoke("db_close");
    if (turn.isSuperseded()) return;
    await invoke("db_open", {});
    if (turn.isSuperseded()) return;
    const setup = await completeFirstRun(db, {
      locale: choices.locale,
      persona: choices.persona,
      personaContextLabel: choices.personaContextLabel,
      starterCards: starterCards(choices.locale),
    });
    if (turn.isSuperseded()) return;
    // The starter habits are for grown-ups ("after work"). A pupil can still
    // turn them on in the settings.
    if (choices.persona === "school") writeHabitsShown(localStorage, false);
    await openLocalLibrary(setup);
  });
}

const setupWizard = initSetupWizard({
  complete: startOnThisDevice,
  openPairing: () => showPairing(false),
});

async function start(): Promise<void> {
  // Remove the Phase-0 test shortcut if an upgraded installation still has it.
  localStorage.removeItem("zam.syncUrl");
  localStorage.removeItem("zam.authToken");

  // A pairing store that cannot be *read* is not the same as no pairing, and
  // neither is a reason to give up: the device-local library is still there.
  // An unsigned simulator build has no keychain entitlement and fails here
  // with OSStatus -34018 — a learner opening the app for the first time must
  // not be met with that.
  let stored: string | null = null;
  try {
    stored = await invoke<string | null>("pairing_load");
  } catch {
    stored = null;
  }

  if (stored) {
    await connectionCoordinator.run("auto", async (turn) => {
      try {
        const payload = parseZamPairPayload(stored);
        currentPairing = payload;
        currentUserId = payload.learner.userId;
        remoteStartupIncomplete = true;
        showApp(payload);
        await connect(payload, false, turn);
      } catch (error) {
        if (turn.isSuperseded()) return;
        const message = errorMessage(error);
        if (classifySyncError(message) === "auth") {
          remoteStartupIncomplete = false;
          promptRepair(tf("token_expired_repair", { message }));
          return;
        }
        showPairing(false);
        setPairingStatus(tf("stored_pairing_failed", { error: message }), true);
      }
    });
    return;
  }

  // No pairing: Android and iOS both start from the device-local library. QR
  // pairing is a voluntary takeover, never a prerequisite (ADRs 2026-08-08
  // and 2026-08-09).
  await connectionCoordinator.run("auto", async (turn) => {
    try {
      const launch = await prepareStandaloneLaunch(db, () =>
        invoke("db_open", {}),
      );
      if (turn.isSuperseded()) return;
      if (launch.kind === "library") {
        await openLocalLibrary(launch.setup);
        return;
      }
      setupWizard.restart();
      nav.showRoot("setup");
    } catch (error) {
      if (turn.isSuperseded()) return;
      setupWizard.restart();
      nav.showRoot("setup");
      setupWizard.setStatus(
        tf("local_open_failed", { error: errorMessage(error) }),
        true,
      );
    }
  });
}

/**
 * Read again what is left for today, for the list and for the reminder. The
 * phone says later what this found, so it has to run whenever ZAM may be left:
 * a session has ended, or the app goes to the back in the middle of one.
 */
function lookAgain(): void {
  if (!currentUserId) return;
  void habits.refresh();
  void reminderNotes.recount();
}
window.addEventListener("online", () => {
  void recoverRemoteOnline({
    hasPairing: () => Boolean(currentPairing),
    isStartupIncomplete: () => remoteStartupIncomplete,
    isSchemaReady: () => remoteSchema.isReady(),
    needsDashboardRecovery: () => remoteDashboardRecoveryNeeded,
    isConnectionBusy: () => connectionCoordinator.isBusy(),
    resumeStartup: resumeRemoteStartup,
    ensureSchema: () => remoteSchema.ensure(showUpgrade),
    refreshDashboard: async () => {
      if (currentUserId) await refresh(currentUserId);
    },
    lookAgain,
    setOnline: setRemoteOnline,
    setOffline: setRemoteOffline,
    promptAuthRepair: (message) =>
      promptRepair(tf("token_expired_repair", { message })),
  });
});
window.addEventListener("focus", () => {
  window.setTimeout(() => void takeSharedImport(), 150);
});
document.addEventListener("visibilitychange", () => {
  // Coming back: the app may have slept past midnight, and cards may have
  // become due. Leaving: best effort, the phone may stop the app any moment.
  lookAgain();
  if (document.visibilityState === "visible") {
    window.setTimeout(() => void takeSharedImport(), 150);
    return;
  }
  // Where a session cannot outlive backgrounding (iOS), end it explicitly:
  // the OS takes the microphone back regardless, and a session left "running"
  // would sit waiting for audio that can never arrive. Android deliberately
  // keeps going here — reviewing with the screen off is the whole point of
  // hands-free (ADR 2026-07-31).
  if (!platformFeatures.voiceSurvivesBackground && voiceController.active) {
    void pauseVoiceMode();
  }
});

function setReminderStatus(text: string, isError = false): void {
  reminderStatus.textContent = text;
  reminderStatus.classList.toggle("error", isError);
}

function renderReminderControls(): void {
  reminderEnabled.checked = reminderConfig.enabled;
  reminderTime.value = formatTimeInput(reminderConfig);
}

/** Persist config and (re)schedule or cancel the daily WorkManager reminder. */
async function applyReminder(requestPermission: boolean): Promise<void> {
  localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(reminderConfig));
  try {
    let denied = false;
    if (reminderConfig.enabled && requestPermission) {
      const permission = await invoke<{ notifications?: string }>(
        "reminder_request_permissions",
      );
      denied = Boolean(
        permission?.notifications && permission.notifications !== "granted",
      );
    }
    await invoke("reminder_schedule", {
      enabled: reminderConfig.enabled,
      initialDelayMs: millisUntilNext(
        reminderConfig.hour,
        reminderConfig.minute,
      ),
    });
    if (!reminderConfig.enabled) {
      setReminderStatus(t("reminder_off"));
    } else if (denied) {
      setReminderStatus(t("reminder_denied"), true);
    } else {
      setReminderStatus(
        tf("reminder_active", { time: formatTimeInput(reminderConfig) }),
      );
    }
  } catch (error) {
    setReminderStatus(
      tf("reminder_set_failed", { error: errorMessage(error) }),
      true,
    );
  }
}

reminderEnabled.addEventListener("change", () => {
  reminderConfig = { ...reminderConfig, enabled: reminderEnabled.checked };
  void applyReminder(true);
});

reminderTime.addEventListener("change", () => {
  const parsed = parseTimeInput(reminderTime.value);
  if (!parsed) {
    setReminderStatus(t("invalid_time"), true);
    renderReminderControls();
    return;
  }
  reminderConfig = {
    ...reminderConfig,
    hour: parsed.hour,
    minute: parsed.minute,
  };
  void applyReminder(false);
});

function setUpdateStatus(text: string, isError = false): void {
  updateStatus.textContent = text;
  updateStatus.classList.toggle("error", isError);
}

async function refreshInstalledVersion(): Promise<void> {
  try {
    const info = await invoke<{ versionName: string; versionCode: number }>(
      "update_get_version",
    );
    updateVersion.textContent = tf("update_current", {
      version: info.versionName,
    });
  } catch {
    updateVersion.textContent = "";
  }
}

async function checkForAppUpdate(quiet = false): Promise<void> {
  checkUpdateButton.disabled = true;
  installUpdateButton.hidden = true;
  pendingUpdate = null;
  if (!quiet) setUpdateStatus(t("update_checking"));
  try {
    const info = await invoke<MobileUpdateInfo>("update_check", {
      manifestUrl: DEFAULT_MOBILE_UPDATE_MANIFEST,
    });
    updateVersion.textContent = tf("update_current", {
      version: info.currentVersionName,
    });
    if (info.updateAvailable) {
      pendingUpdate = info;
      installUpdateButton.hidden = false;
      setUpdateStatus(tf("update_available", { version: info.version }));
    } else if (!quiet) {
      setUpdateStatus(
        tf("update_current_ok", { version: info.currentVersionName }),
      );
    }
  } catch (error) {
    if (!quiet) {
      setUpdateStatus(
        tf("update_failed", { error: errorMessage(error) }),
        true,
      );
    }
  } finally {
    checkUpdateButton.disabled = false;
  }
}

voiceEngineSelect.addEventListener("change", () => {
  const chosen = voiceEngineSelect.value as VoiceEnginePreference;
  if (!VOICE_ENGINE_PREFERENCES.includes(chosen)) return;
  voicePreference = chosen;
  localStorage.setItem(VOICE_PREFERENCE_STORAGE_KEY, chosen);
  renderVoiceSettings();
});

checkUpdateButton.addEventListener("click", () => {
  void checkForAppUpdate(false);
});

installUpdateButton.addEventListener("click", async () => {
  if (!pendingUpdate?.url) return;
  installUpdateButton.disabled = true;
  setUpdateStatus(t("update_downloading"));
  try {
    await invoke("update_install", { url: pendingUpdate.url });
    setUpdateStatus(t("update_install_started"));
  } catch (error) {
    setUpdateStatus(tf("update_failed", { error: errorMessage(error) }), true);
  } finally {
    installUpdateButton.disabled = false;
  }
});

// Localise the static chrome from the device locale; showApp re-applies the
// paired learner's locale once a pairing is loaded.
applyLocale(navigator.language);
renderReminderControls();
void refreshInstalledVersion();
// Hide what this platform does not have, then run the quiet update check only
// where in-app updates exist — on iOS it fails by design and would surface a
// misleading error.
void applyPlatformFeatures().then(() => {
  if (platformFeatures.inAppUpdate) void checkForAppUpdate(true);
});
if (reminderConfig.enabled) {
  // Re-arm the schedule from stored config on launch without a permission prompt.
  void applyReminder(false);
}

void start();
