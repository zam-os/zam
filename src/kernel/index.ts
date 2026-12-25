/**
 * ZAM Learning Kernel — Public API
 *
 * The kernel is AI-agnostic: it contains zero LLM dependencies.
 * It is pure learning science logic.
 */

export type {
  AiCapability,
  AiPlatform,
  AiTier,
  AiTierAvailability,
  AiTierDecision,
  AiTierPlan,
  AiTierPreference,
  AiTierReason,
} from "./ai/tier-preference.js";
export {
  AI_CAPABILITIES,
  AI_TIER_PREFERENCES,
  DEFAULT_AI_TIER_PREFERENCES,
  DEVICE_TIER_SUPPORT,
  decideAiTier,
  hasDeviceTier,
  isAiPreferenceConfigurable,
  isAiTierPreference,
  resolveAiCapabilityTier,
  resolveAiTierPlan,
} from "./ai/tier-preference.js";

export type {
  LearningClock,
  LearningClockOptions,
} from "./analytics/learning-clock.js";
export {
  createLearningClock,
  LEARNING_FOLLOW_UP_CAP_MS,
  LEARNING_IDLE_GRACE_MS,
} from "./analytics/learning-clock.js";
export type {
  ActivityBucketLabelOptions,
  ActivityPeriod,
  GetReviewActivityOptions,
  ParsedActivityBucket,
  RecentDaysSummary,
  ReviewActivity,
  ReviewActivityBucket,
} from "./analytics/progress.js";
// Analytics
export {
  DEFAULT_ACTIVITY_WINDOWS,
  formatActivityBucketLabel,
  getReviewActivity,
  parseActivityBucket,
  STUDY_TIME_CAP_MS,
  summarizeRecentDays,
} from "./analytics/progress.js";
export type { DomainCompetence, UserStats } from "./analytics/stats.js";
export {
  getDomainCompetence,
  getUserStats,
  MATURE_STABILITY_DAYS,
} from "./analytics/stats.js";
export type {
  AddConnectionInput,
  AddConnectionResult,
  AliasRow,
  AtlasLensInfo,
  AtlasPrefs,
  AtlasRegionView,
  AtlasThread,
  AtlasUnitView,
  AtlasView,
  BindingRow,
  BuiltInLensKind,
  Condition,
  ConditionCard,
  ConditionTexture,
  ConnectionAuthor,
  ConnectionErrorCode,
  ConnectionScope,
  CustomLensInput,
  DerivedPlacement,
  EffectiveVariant,
  EmblemAuthor,
  EmblemErrorCode,
  EmblemScope,
  EmblemSource,
  EmblemSubject,
  EmblemValidation,
  IslandPlace,
  LandHex,
  LandState,
  LearnerAtlas,
  LensCuration,
  LensDefinition,
  LensEdit,
  LensEditErrorCode,
  LensEditOp,
  LensEditResult,
  LensKind,
  LensProposal,
  LensRows,
  LensSnapshot,
  MemberRow,
  MovePlanetResult,
  OwnPlanet,
  PaletteTheme,
  PathStep,
  PlacedBy,
  PlacedUnit,
  PlaceInfo,
  PlanetErrorCode,
  PlanetKind,
  ReadUp,
  RegionRow,
  ResolvedEmblem,
  RevalidateResult,
  Rgb,
  SeedEmblem,
  SetEmblemInput,
  SetEmblemResult,
  SettlePlan,
  SettleResult,
  Shade,
  StoredThread,
  TakeResult,
  ThreadEnd,
  ThreadKind,
  UnitKey,
  UnitRow,
  VariantChoice,
} from "./atlas/index.js";
export {
  ATLAS_LENS_SETTING,
  ATLAS_LENSES,
  ATLAS_SHOW_NEW_SETTING,
  acceptLensProposal,
  addConnection,
  applyLensEdits,
  applySettle,
  assertLensOnLibrary,
  assertPrerequisitePlanets,
  atlasHomeSetting,
  atlasLens,
  atlasLensInfo,
  BASE_SHADE,
  CONDITION_BAND_RATIOS,
  CONDITION_TEXTURE,
  ConnectionError,
  CUSTOM_LENS_KIND,
  cardCondition,
  chooseVariant,
  chooseVariantIn,
  cleanTopic,
  clearLibraryVariant,
  clearPersonalEmblem,
  clearSharedEmblem,
  conditionFill,
  createCustomLens,
  DECAY_LAPSES,
  defaultAtlasLens,
  deriveDomainLens,
  deriveLens,
  deriveSchule,
  deriveWeltwissen,
  directedThreadEnds,
  dropOtherPlanetMembers,
  EMBLEM_MAX_CHARS,
  EMBLEM_VALIDATOR_VERSION,
  EmblemError,
  effectiveVariants,
  emblemDataUrl,
  ensureLensRow,
  ensureWorldLenses,
  findLensId,
  GLYPH_MAX_CHARS,
  glyphEmblemSvg,
  hslToRgb,
  hueFor,
  hueKeyForDomain,
  ISLAND_GAP,
  isBuiltInLensKind,
  islandDrift,
  isSchoolPlace,
  LEBEN_LENS,
  LENSES,
  LensEditError,
  lensCuration,
  lensOnLibrary,
  lensPlacements,
  lensRowsForRead,
  libraryLens,
  libraryLenses,
  libraryVariantUnits,
  loadBindings,
  loadConnections,
  loadCustomLenses,
  loadLandState,
  loadLensRows,
  loadUnitPlanets,
  loadUnits,
  MAX_CURATION_TEXT,
  MAX_CUSTOM_LENS_LEVELS,
  MAX_DRIFT_PER_SETTLE,
  MAX_LENS_EDITS,
  MAX_PLACE_NAME,
  MAX_PROPOSAL_REGIONS,
  MAX_THREAD_NOTE,
  markLensStale,
  missingLevels,
  moveUnitsToPlanet,
  normalizeDomainPrefix,
  OUTSIDE_CURRICULUM_KEY,
  orientThread,
  ownPlanetOf,
  PLANET_LENSES,
  PlanetError,
  PRODUKTE_LENS,
  parseEmblemSubject,
  parseOwnPlanet,
  parseThreadKind,
  placeUnits,
  planForSnapshot,
  planSettle,
  primaryLens,
  proposeLensReplacement,
  readAtlas,
  readAtlasPrefs,
  readLearnerAtlas,
  readUpFor,
  readUpForTokens,
  readUpForUnits,
  regionEmblemKey,
  regionShade,
  regionTokenIds,
  removeConnection,
  removeCustomLens,
  resolveEmblem,
  resolveEmblems,
  resolveLensKind,
  resolvePlace,
  revalidateEmblems,
  rgbCss,
  SCHULE_LENS,
  SUBJECT_HUES,
  seedEmblem,
  seedEmblems,
  seedSubjectEmblem,
  setEmblem,
  setLibraryVariant,
  settleLens,
  sharedEmblemKeys,
  snapshotForRead,
  snapshotLens,
  subjectEmblemKey,
  subjectName,
  THREAD_KINDS,
  takeUnits,
  UNNAMED_LEVEL,
  UNSORTED_KEY,
  UNTERNEHMEN_LENS,
  undoVariant,
  unitCondition,
  unitKeyFor,
  unitPlanetsFrom,
  unitsHeldByThreads,
  unitTokenIds,
  validateEmblem,
  validateGlyph,
  validateLensProposal,
  WELTWISSEN_LENS,
  WELTWISSEN_SEED,
  weakestCondition,
  webSourceUrl,
} from "./atlas/index.js";
export type {
  ADOCredentials,
  CredentialCheckEntry,
  Credentials,
  LibraryKind,
  PostgresAuthMode,
  PostgresCredentials,
  PreviousLibrary,
  StoredCredentials,
  StoredPostgresCredentials,
  StoredPreviousLibrary,
  TursoCredentials,
} from "./credentials.js";
// Credentials (stored in ~/.zam/credentials.json, survives db deletion)
export {
  checkCredentials,
  clearADOCredentials,
  clearPostgresCredentials,
  clearPreviousLibrary,
  clearProviderApiKey,
  clearTursoCredentials,
  configuredLibraryKind,
  credentialsNeedVaultAccess,
  getADOCredentials,
  getPostgresCredentials,
  getPreviousLibrary,
  getProviderApiKey,
  getTursoCredentials,
  invalidateCredentialsSnapshot,
  isOsReference,
  isVaultReference,
  keepLibraryAsPrevious,
  libraryOsSecretPending,
  listProviderApiKeyRefs,
  loadCredentials,
  loadStoredCredentials,
  looksLikeSecretUri,
  moveLiteralSecretsToOsStore,
  postgresVaultAccessPending,
  resetCredentialsResolutionState,
  resolveCredentials,
  restorePreviousLibrary,
  saveCredentials,
  secretRefFromUri,
  setADOCredentials,
  setPostgresCredentials,
  setProviderApiKey,
  setTursoCredentials,
  tursoVaultAccessPending,
} from "./credentials.js";
// Database
export type {
  ConnectionOptions,
  DatabaseProvider,
  DatabaseTargetInfo,
} from "./db/connection.js";
export {
  describePostgresTarget,
  getDatabaseTargetInfo,
  getDefaultDbPath,
  hasPostgresPasswordSupplier,
  isTransientRemoteDatabaseError,
  openDatabase,
  openDatabaseWithSync,
  openPostgresAdministration,
  openReadOnlySqliteDatabase,
  postgresSslFor,
  registerPostgresPasswordSupplier,
  resetPostgresPasswordSuppliers,
} from "./db/connection.js";
export type {
  PostgresDatabaseOptions,
  PostgresPasswordSupplier,
} from "./db/postgres.js";
export { openPostgresDatabase } from "./db/postgres.js";
// Provisioning is deliberately also importable directly from
// `db/provision.js`: the mobile WebView cannot load this barrel, which reaches
// Node through the driver layer. Both entrances lead to the same code.
export {
  applySchemaAndMigrations,
  CURRENT_SCHEMA_VERSION,
  ensureSchemaAndMigrations,
  runMigrations,
} from "./db/provision.js";
export type { RemoteDatabaseOptions } from "./db/remote/provider.js";
export { openRemoteDatabase } from "./db/remote/provider.js";
export { PERSONAL_ONLY_TABLES } from "./db/schema.js";
export type { ImportResult, SnapshotManifest } from "./db/snapshot.js";
export {
  exportSnapshot,
  importSnapshot,
  parseSnapshot,
  SNAPSHOT_VERSION,
  verifySnapshot,
} from "./db/snapshot.js";
export { dialectOf, nowIso, parseStoredTimestampUtc } from "./db/sql.js";
export type {
  Database,
  DatabaseValue,
  RunResult,
  SqlDialect,
  Statement,
} from "./db/types.js";
export type { CreateGoalInput, GoalSummary } from "./goals/engine.js";
// Goals
export {
  createGoal,
  getGoal,
  getGoalTree,
  listGoals,
  updateGoalStatus,
} from "./goals/engine.js";
export type { Goal, GoalFrontmatter, GoalStatus } from "./goals/parser.js";
export {
  extractTasks,
  extractTokenRefs,
  parseGoalFile,
  serializeGoal,
} from "./goals/parser.js";
// Habits
export type {
  AdoptHabitStartersInput,
  CreateHabitInput,
  GetHabitDayInput,
  Habit,
  HabitDay,
  HabitDayState,
  HabitDoneBy,
  HabitRef,
  HabitRuleCode,
  HabitToday,
  HabitWeekDay,
  OrderHabitsInput,
  SetHabitCheckInput,
  SetShortDayInput,
  ShownHabit,
  TodayChoresSummary,
  UpdateHabitInput,
} from "./habits/habit.js";
export {
  adoptHabitStarters,
  createHabit,
  deleteHabit,
  getHabitDay,
  HABIT_PERIOD_WINDOW,
  HABIT_TEXT_MAX,
  HABIT_WINDOW_DAYS,
  HabitRuleError,
  isHabitDayOver,
  isHabitRhythm,
  MAX_ACTIVE_BY_RHYTHM,
  MAX_ACTIVE_HABITS,
  orderHabits,
  pauseHabit,
  REVIEWS_HABIT_CARDS,
  resumeHabit,
  selectTodayChores,
  setHabitCheck,
  setShortDay,
  TODAY_CHORE_LIMIT,
  updateHabit,
  weekStartOf,
} from "./habits/habit.js";
export type {
  HabitLesson,
  HabitRhythm,
  HabitStarter,
  HabitText,
} from "./habits/starters.js";
export {
  CLEANING_STARTERS,
  DAILY_HABIT_STARTERS,
  HABIT_RHYTHMS,
  HABIT_STARTERS,
  habitStarter,
  habitStarterText,
  REVIEWS_STARTER_ID,
} from "./habits/starters.js";
export type {
  MaterialAnalysis,
  MaterialAreaContext,
  MaterialBonusItem,
  MaterialChoice,
  MaterialCommitInput,
  MaterialCommitResult,
  MaterialFile,
  MaterialImportRecord,
  MaterialKind,
  MaterialMatchOptions,
  MaterialOrigin,
  MaterialPlace,
  MaterialProposal,
  MaterialProposalSet,
  MaterialReviewRow,
  MaterialTarget,
} from "./import/material-import.js";
export {
  commitMaterialImport,
  findImportsByFingerprints,
  IMPORT_SOURCE_PREFIX,
  LEXICAL_MATCH_MIN_SHARED,
  LEXICAL_MATCH_THRESHOLD,
  listMaterialAreaContext,
  listMaterialBonusItems,
  MATERIAL_KINDS,
  MATERIAL_ORIGINS,
  MATERIAL_PLACE_LENSES,
  MATERIAL_PROPOSAL_SET_VERSION,
  MAX_CONTINUATION_ITEMS,
  MAX_MATERIAL_FILES,
  MAX_MATERIAL_PROPOSALS,
  MAX_PLACE_BELOW,
  MaterialProposalSetError,
  matchMaterialProposals,
  materialFormulasWithoutSpeech,
  materialSpeechIssues,
  materialStems,
  normaliseMaterialArea,
  parseMaterialProposalSet,
  presetFor,
  takeMaterialBonusItem,
  VECTOR_MATCH_THRESHOLD,
  withMaterialSpeech,
} from "./import/material-import.js";
export type {
  ConfirmCounts as MaterialConfirmCounts,
  MaterialAreaGroup,
  MaterialChoices,
  MaterialReviewRowShape,
} from "./import/material-review-state.js";
export {
  COLLAPSE_BONUS_AFTER,
  confirmCounts as materialConfirmCounts,
  decisionsOf as materialDecisionsOf,
  initialChoices as initialMaterialChoices,
  materialAreaGroups,
} from "./import/material-review-state.js";
export type {
  TextImportAction,
  TextImportAssetInput,
  TextImportCardInput,
  TextImportCommitOptions,
  TextImportCommitResult,
  TextImportCounts,
  TextImportDeckPreview,
  TextImportDocument,
  TextImportFormat,
  TextImportMediaReference,
  TextImportNotice,
  TextImportPreview,
  TextImportPreviewCard,
  TextImportProgress,
} from "./import/text-import.js";
export {
  commitTextImport,
  previewTextImport,
} from "./import/text-import.js";
export type { TopicImportRecord } from "./import/topic-import.js";
export {
  isTopicImportSource,
  MAX_TOPIC_TITLE,
  normalizeTopicTitle,
  recordTopicImport,
  TOPIC_SOURCE_PREFIX,
} from "./import/topic-import.js";
export {
  ACADEMY_GRADE_CROSS,
  ACADEMY_OTHER_BUCKET,
  ACADEMY_SCHOOL_INDEPENDENT,
  type AcademyBereichTile,
  type AcademyCellBase,
  type AcademyCellFacet,
  type AcademyFilter,
  type AcademyGradeFilter,
  type AcademyGradeTile,
  type AcademySchoolOption,
  type AcademySubjectSchoolBadge,
  type AcademySubjectTile,
  type AcademyTaxonomy,
  type AcademyTileHint,
  buildAcademyBereichTiles,
  buildAcademyFacet,
  buildAcademyGradeTiles,
  buildAcademySchoolOptions,
  buildAcademySubjectTiles,
  DEFAULT_ACADEMY_TAXONOMY,
  enrichAcademyCells,
  filterAcademyCells,
  formatAcademyGrades,
  sortAcademyCellsForDisplay,
  taxonomyFromIndex,
} from "./library/academy-browse.js";
export {
  ACADEMY_ORIGIN,
  type AcademyBereich,
  type AcademyCatalog,
  type AcademyCatalogEntry,
  type AcademyCatalogSource,
  type AcademyFach,
  type AcademyFachverbund,
  type AcademyIndex,
  type AcademyPackageMeta,
  type AcademySchool,
  academyAppSlug,
  academyUrl,
  bundleStandsIn,
  countUserAcademyAppCards,
  type ParseAcademyIndexOptions,
  parseAcademyCatalog,
  parseAcademyIndex,
  providerOrigin,
  userHoldsAcademyAppCards,
} from "./library/academy-catalog.js";
export {
  ACADEMY_PROVIDER_FILE,
  type AcademyProvider,
  type AcademyProviderAuth,
  type AcademyProviderIdentity,
  assertAcademyProviderOrigin,
  isGuid,
  parseAcademyProvider,
  providerFeedbackUrl,
  providerTokenScope,
  reservedProviderIds,
  tileInNamespace,
  ZAM_ACADEMY_PREFIX,
} from "./library/academy-provider.js";
export {
  countAnswerPoints,
  MAX_SCORED_BLOOM_LEVEL,
  parseAnswerPoints,
  ratingFromCoverage,
  shouldShowPointCount,
  supportsAnswerPoints,
} from "./library/answer-points.js";
export type {
  BonusCandidate,
  BonusOptions,
  EnrolBonusResult,
} from "./library/bonus.js";
export {
  bonusCandidates,
  enrolBonusAtom,
  heldAtomIds,
} from "./library/bonus.js";
export type {
  BundledCellEnrolResult,
  BundledCellInfo,
  BundledCellStatus,
  CurriculumScope,
  EnrolBundledCellProgress,
  ReconcileBundledTilesOptions,
  ReconcileBundledTilesResult,
} from "./library/bundled-cells.js";
export {
  BUNDLED_CELLS,
  BUNDLED_TILES,
  type BundledTile,
  bundledCellInfoForTile,
  collectAcademyCards,
  type EnrolBundledCellOptions,
  enrolBundledCell,
  findBundledCellsForScope,
  getBundledCell,
  getBundledCellEnrolment,
  getBundledCellsWithStatus,
  getBundledCellTile,
  hasNonAcademyCurriculumCells,
  installedAcademyCells,
  installedTileVersion,
  isBundledCellInstalled,
  listBundledCells,
  needsGenericCurriculumImport,
  reconcileInstalledBundledTiles,
} from "./library/bundled-cells.js";
export {
  CARD_SHAPE_RULES,
  CARD_TEXT_RULE,
  cardShapeRuleLines,
  PLAIN_FORMULA_RULE,
} from "./library/card-shape.js";
export type {
  CardSegment,
  CardText,
  CardTextIssue,
  ImageSegment,
  MathSegment,
  PlainTextMarkup,
  PlainTextMarkupCode,
  TextSegment,
  ValidateCardTextOptions,
} from "./library/card-text.js";
export {
  describePlainTextMarkup,
  findPlainTextMarkup,
  isValidCardText,
  MAX_CARD_SEGMENTS,
  MAX_SPEECH_LENGTH,
  normalizeCardText,
  plainProjection,
  spokenProjection,
  validateCardText,
} from "./library/card-text.js";
export type {
  CardTextInput,
  CardTextInputMode,
  CardTextInputResult,
  CardTextNote,
} from "./library/card-text-input.js";
export {
  dropEmphasis,
  formulasWithoutSpeech,
  readCardTextInput,
  repairEatenBackslashes,
  texAsText,
  withSpeech,
} from "./library/card-text-input.js";
export type { PlaceholderText } from "./library/card-text-placeholders.js";
export {
  fromPlaceholderText,
  toPlaceholderText,
} from "./library/card-text-placeholders.js";
export type {
  CardTextColumns,
  CardTextFields,
  WriteCardTextResult,
} from "./library/card-text-store.js";
export {
  assertPlainWriteAllowed,
  CardTextError,
  parseStoredCardText,
  writeCardText,
} from "./library/card-text-store.js";
export type {
  DollarLiftMode,
  DollarLiftResult,
  UnliftedDollarSpan,
} from "./library/dollar-lift.js";
export {
  DollarLiftError,
  liftDollarMath,
  looksLikeMath,
} from "./library/dollar-lift.js";
export {
  type EnrolInstalledTileResult,
  enrolInstalledTile,
  hasInstalledProviderOrigin,
  type InstalledProviderTile,
  isProviderTileId,
  listInstalledProviderTiles,
  providerTileForItem,
} from "./library/installed-tiles.js";
export { applyPendingItemReplacements } from "./library/item-replacements.js";
export type {
  InstallKvtOptions,
  InstallKvtResult,
  KvtAtom,
  KvtPracticeItem,
  KvtProgress,
  KvtRetiredCurriculumBinding,
  KvtRetiredItem,
  KvtTile,
  MaterialiseKvtOptions,
  MaterialiseKvtResult,
} from "./library/kvt-attach.js";
export {
  ATOM_ID_PATTERN,
  hasPendingCurriculumRetirements,
  installKvtTile,
  kvtItemPlainTexts,
  materialiseKvtCards,
} from "./library/kvt-attach.js";
export type {
  UnchosenGroup,
  UnchosenMember,
} from "./library/learning-content.js";
export {
  listUnchosenGroups,
  listUnchosenMembers,
} from "./library/learning-content.js";
export type {
  AssessPreconditionInput,
  AssessPreconditionResult,
  PreconditionCandidate,
} from "./library/precondition-assessment.js";
export {
  assessPrecondition,
  cancelMatchingPreconditionDeferrals,
  getPreconditionCandidates,
  liftActivePreconditionDeferral,
  liftPreconditionBury,
  PRECONDITION_BURIED_REASON,
  PRECONDITION_HORIZON_DAYS,
  PRECONDITION_READY_REASON,
  PRECONDITION_STAGGER_DAYS,
  preconditionBuriedUntil,
} from "./library/precondition-assessment.js";
export type {
  PublicationCheck,
  PublicationCheckCode,
  PublicationFieldChanges,
  PublicationFields,
  PublicationReview,
} from "./library/publication.js";
export {
  assertFieldsReadyToPublish,
  assertReadyToPublish,
  evaluatePublicationReadiness,
  isDerivedSlug,
  isSlugEcho,
  structuralPublicationChecks,
} from "./library/publication.js";
export type {
  PracticeOptions,
  PullForwardCandidate,
  PullForwardOptions,
  PullForwardResult,
} from "./library/pull-forward.js";
export {
  getPullForwardCandidates,
  nextPracticeCard,
  pullForwardCards,
} from "./library/pull-forward.js";
export type {
  PublishRevisionInput,
  PublishRevisionResult,
  RevisionChanges,
  RevisionImpact,
  RevisionMateriality,
} from "./library/revision.js";
export {
  getRevisionImpact,
  isAwaitingRetest,
  publishTokenRevision,
  publishTokenRevisionInTransaction,
} from "./library/revision.js";
export { texToPlain } from "./library/tex-plain.js";
export type {
  TexIssue,
  TexIssueCode,
  TexLexResult,
  TexToken,
} from "./library/tex-tokenizer.js";
export {
  FORBIDDEN_TEX_COMMANDS,
  isInventoryControlWord,
  MATH_ENVIRONMENTS,
  MATH_INVENTORY_VERSION,
  MAX_TEX_LENGTH,
  texIssues,
  tokenizeTex,
} from "./library/tex-tokenizer.js";
export { compareTileVersions } from "./library/tile-version.js";
export type {
  LibraryTopic,
  StartLibraryTopicResult,
} from "./library/topics.js";
export {
  libraryTopicKey,
  libraryTopicName,
  listLibraryTopics,
  startLibraryTopic,
} from "./library/topics.js";
export type {
  AgentSkill,
  CreateAgentSkillInput,
  SkillSource,
} from "./models/agent-skill.js";
export {
  createAgentSkill,
  getAgentSkill,
  listAgentSkills,
} from "./models/agent-skill.js";
export type {
  Assignment,
  CreateAssignmentInput,
} from "./models/assignment.js";
export {
  bindStandingAssignments,
  createAssignment,
  getAssignment,
  listAssignmentsByAssigner,
  listAssignmentsForLearner,
  withdrawAssignment,
} from "./models/assignment.js";
export type {
  Card,
  CardDeletionImpact,
  CardState,
  DeleteCardResult,
  DueSummary,
  UpdateCardInput,
} from "./models/card.js";
export {
  cardTopicTitle,
  deleteCardForUser,
  detachCardForUser,
  ensureCard,
  getBlockedCards,
  getCard,
  getCardById,
  getCardDeletionImpact,
  getDueCards,
  getDueSummary,
  hasStandingAssignment,
  reattachCardForUser,
  resetCardsForToken,
  updateCard,
} from "./models/card.js";
export type { InlineImageType } from "./models/inline-image.js";
export {
  inlineImageIssue,
  MAX_INLINE_IMAGE_BYTES,
  sniffInlineImageType,
} from "./models/inline-image.js";
export type {
  CreateKnowledgeContextInput,
  KnowledgeContext,
  UpdateKnowledgeContextInput,
} from "./models/knowledge-context.js";
export {
  assignTokenToContext,
  createKnowledgeContext,
  deleteKnowledgeContext,
  getKnowledgeContextById,
  getKnowledgeContextByName,
  listContextsForToken,
  listKnowledgeContexts,
  unassignTokenFromContext,
  updateKnowledgeContext,
} from "./models/knowledge-context.js";
export type {
  ImageOcclusionShape,
  TokenMedia,
  TokenMediaKind,
  TokenMediaSide,
} from "./models/media.js";
export { getTokenMedia } from "./models/media.js";
export type {
  PersonaContextSeedResult,
  PersonaDescriptor,
  PersonaId,
  PersonaImportPath,
} from "./models/persona.js";
export {
  DEFAULT_PERSONA_ID,
  getPersonaDescriptor,
  isPersonaId,
  PERSONA_DESCRIPTORS,
  seedPersonaKnowledgeContext,
} from "./models/persona.js";
export type {
  Neighborhood,
  NeighborhoodToken,
  Prerequisite,
  PrerequisiteWithToken,
} from "./models/prerequisite.js";
export {
  addPrerequisite,
  buildAncestorMap,
  getBlockingPrerequisites,
  getDependents,
  getPrerequisites,
  getTokenNeighborhood,
  removePrerequisite,
  wouldCreateCycle,
} from "./models/prerequisite.js";
export type { CreateReviewInput, ReviewLog } from "./models/review.js";
export {
  getReviewsForCard,
  getReviewsForUser,
  logReview,
} from "./models/review.js";
export type {
  CreateSessionInput,
  ExecutionContext,
  LogStepInput,
  Session,
  SessionStep,
  SessionSummary,
} from "./models/session.js";
export {
  endSession,
  getSessionSummary,
  logStep,
  startSession,
} from "./models/session.js";
export type {
  SettingScope,
  SettingsScope,
  SettingsScopeResolver,
  UserSetting,
} from "./models/settings.js";
export {
  bindSettingsScope,
  DRAFT_FIRST_SETTING,
  deleteSetting,
  forgetSettingsScope,
  getAllSettings,
  getAllSettingsDetailed,
  getSetting,
  getSettings,
  hasSettingsScopeResolver,
  maskSecret,
  maskSettingValue,
  OWN_PLANET_SETTING,
  registerSettingsScopeResolver,
  setSetting,
  settingScopeOf,
} from "./models/settings.js";
export type {
  CloseSubtaskInput,
  HandOverSubtaskInput,
  PlanSubtaskInput,
  PlanSubtasksInput,
  Subtask,
  SubtaskCheck,
  SubtaskHelp,
  SubtaskKind,
  SubtaskOwner,
  SubtaskState,
} from "./models/subtask.js";
export {
  closeSubtask,
  handOverSubtask,
  listSubtasks,
  MAX_SUBTASKS,
  planSubtasks,
  SubtaskRuleError,
} from "./models/subtask.js";
export type {
  BloomLevel,
  ConfirmFoundationsResult,
  CreateTokenInput,
  CurriculumCardInput,
  CurriculumTopicCard,
  DeleteTokenResult,
  DeleteTokensResult,
  EditorialState,
  FoundationProposalInput,
  ImportCurriculumResult,
  ListTokensOptions,
  PersonalCard,
  QuestionSource,
  SourceProposalInput,
  SplitProposalInput,
  SymbiosisMode,
  Token,
  TokenDeleteImpact,
  UpdateTokenInput,
} from "./models/token.js";
// Models
export {
  applySourceProposals,
  buildTokenSlug,
  clearTokenMaintenance,
  confirmCardSplit,
  confirmFoundations,
  confirmSourceImport,
  countUserCardsForCurriculumTopic,
  createToken,
  deleteCurriculumCardForUser,
  deleteToken,
  deleteTokens,
  deprecateToken,
  findTokens,
  generateTokenSlug,
  getDisplayTitle,
  getShortSlug,
  getTokenById,
  getTokenBySlug,
  getTokenDeleteImpact,
  getTokensBySourceLinkBase,
  getTokensDeleteImpact,
  importCurriculumCards,
  listPersonalCards,
  listTokens,
  listUserCardsForCurriculumTopic,
  MAX_LOOKUP_TERM,
  newTokenEditorialState,
  normalizeLookupTerm,
  setTokenMaintenance,
  slugify,
  tokenMatchesCurriculumTopicScope,
  tokenSetFingerprint,
  updateToken,
} from "./models/token.js";
export type {
  EmbeddedTokenRow,
  EmbeddingCoverage,
  EmbeddingStaleness,
  TokenEmbedding,
  TokenNeedingEmbedding,
} from "./models/token-embedding.js";
export {
  computeContentHash,
  decodeEmbedding,
  embeddingContentForToken,
  encodeEmbedding,
  getEmbeddingCoverage,
  getTokenEmbedding,
  listEmbeddedTokens,
  listTokensNeedingEmbedding,
  upsertTokenEmbedding,
} from "./models/token-embedding.js";
export type {
  AnalysisResult,
  CommandRecord,
  MonitorEvent,
  ObservationRating,
  TokenPattern,
} from "./observation/analyzer.js";
// Observation
export {
  analyzeObservation,
  pairCommands,
  parseMonitorLog,
} from "./observation/analyzer.js";
export type {
  AttemptActor,
  AttemptChannel,
  AttemptStatus,
  RecordAttemptInput,
  ReviewAttempt,
} from "./observation/attempts.js";
export {
  AssistedSuccessError,
  AttemptConflictError,
  assertAttemptAllowsRating,
  findAttemptByEvidenceKey,
  getAttemptById,
  observationEvidenceKey,
  recordAttempt,
} from "./observation/attempts.js";
export {
  ensureMonitorDir,
  getMonitorDir,
  getMonitorLogStats,
  getMonitorPath,
  monitorLogExists,
  readMonitorLog,
  redactMonitorEvent,
  rewriteMonitorLogRedacted,
  writeMonitorEvent,
} from "./observation/monitor-io.js";
export type { SidecarPrivacyPolicy } from "./observation/observer-sidecar-policy.js";
export {
  SIDECAR_POLICY_FILE,
  syncObserverSidecarPolicy,
  toSidecarPrivacyPolicy,
} from "./observation/observer-sidecar-policy.js";
export type {
  CaptureDecision,
  CaptureDenialReason,
  CaptureRequest,
  ObserverConsent,
  ObserverPolicy,
  ObserverRetention,
  ObserverScope,
  ObserverSettingKey,
  ResolvedCaptureTarget,
} from "./observation/policy.js";
export {
  BUILT_IN_SENSITIVE_MATCHERS,
  DEFAULT_OBSERVER_POLICY,
  decidePostCapture,
  decidePreCapture,
  isObserverPolicyConfigured,
  matchBuiltInSensitive,
  matchDenylist,
  OBSERVER_POLICY_UNSET_HINT,
  OBSERVER_POLICY_VERSION,
  parseObserverList,
  parseObserverPolicy,
  resolveObserverPolicy,
} from "./observation/policy.js";
export {
  looksLikeSecret,
  REDACTED,
  redactCommand,
} from "./observation/redact.js";
export type {
  CloseObservationResult,
  ObservationFile,
  ObservationFileKind,
  ObservationLocations,
  SessionDigest,
  SweepOptions,
  SweepResult,
} from "./observation/retention.js";
export {
  closeSessionObservation,
  defaultDesktopObserverDir,
  deleteObservationFiles,
  getDigestDir,
  inventoryObservationFiles,
  listMonitorLogIds,
  listSessionDigestIds,
  OBSERVATION_SWEEP_INTERVAL_MS,
  readSessionDigest,
  scheduleObservationSweeps,
  sweepObservationFiles,
  writeSessionDigest,
} from "./observation/retention.js";
export type { ScreenObservationRefusal } from "./observation/screen-switch.js";
export {
  SCREEN_OBSERVATION_OFF,
  SCREEN_OBSERVATION_OFF_REASON,
  ScreenObservationOffError,
  screenObservationGate,
  screenObservationRefusal,
} from "./observation/screen-switch.js";
export type {
  ApplySessionSynthesisInput,
  ApplySessionSynthesisResult,
  PrepareSessionSynthesisInput,
  SessionSynthesisCandidate,
  SessionSynthesisEvidence,
  SessionSynthesisPreview,
  SessionSynthesisRecord,
  SynthesisConfidence,
} from "./observation/session-synthesis.js";
export {
  applySessionSynthesis,
  getSessionSynthesisRecords,
  prepareSessionSynthesis,
} from "./observation/session-synthesis.js";
export {
  generateBashHooks,
  generateBashUnhooks,
  generatePowerShellHooks,
  generatePowerShellUnhooks,
  generateZshHooks,
  generateZshUnhooks,
} from "./observation/shell-hooks.js";
export type {
  CommandSequence,
  DiscoveryOptions,
  SkillProposal,
} from "./observation/skill-discovery.js";
export {
  commandsFromDigest,
  digestCommandPrefixes,
  discoverSkills,
} from "./observation/skill-discovery.js";
export type {
  UiActionType,
  UiApplicationContext,
  UiCandidateToken,
  UiEvidenceRef,
  UiEvidenceType,
  UiObservationKind,
  UiObservationReport,
  UiObservedAction,
} from "./observation/ui-observer.js";
export {
  isUiObservationReport,
  parseUiObservationLog,
  UI_OBSERVATION_PROTOCOL_VERSION,
} from "./observation/ui-observer.js";
export {
  appendUiObservationReport,
  ensureUiObserverDir,
  getUiObservationPath,
  getUiObserverDir,
  readUiObservationLog,
  uiObservationLogExists,
} from "./observation/ui-observer-io.js";
export {
  buildUiSynthesisCandidates,
  uiObservationTimeSpan,
} from "./observation/ui-observer-synthesis.js";
export type {
  ApplyDirectRatingInput,
  ApplyDirectRatingResult,
  ExecuteReviewActionInput,
  RecordAssistedStepInput,
  RecordAssistedStepResult,
  ReviewActionResult,
  ReviewActionType,
} from "./recall/actions.js";
export {
  applyDirectRating,
  executeReviewAction,
  recordAssistedStep,
} from "./recall/actions.js";
export type {
  AnswerPresentation,
  AnswerPresentationInput,
  ChoiceEntry,
  ChoiceEntrySource,
  ChoiceEvidence,
  PresentedChoice,
  RecallReason,
} from "./recall/answer-presentation.js";
export {
  applyChoiceOutcome,
  assertChoiceEvidence,
  choiceOptionsNeeded,
  ratingForChoice,
  resolveAnswerPresentation,
  SHOWN_DISTRACTORS,
} from "./recall/answer-presentation.js";
export type {
  CandidateRejection,
  ShownSetRejection,
} from "./recall/choice-checks.js";
export {
  checkCandidate,
  checkShownSet,
  normalizeOption,
} from "./recall/choice-checks.js";
export type {
  ChoiceSuitabilityInput,
  ChoiceUnsuitability,
  DeriveDistractorsInput,
  DerivedDistractor,
  NewDistractor,
  StoreDistractorsInput,
  StoredDistractor,
  StoredDistractorSource,
} from "./recall/choice-options.js";
export {
  choiceSourceHash,
  choiceUnsuitability,
  DERIVED_POOL_SIZE,
  deriveDistractors,
  isChoiceSuitable,
  listActiveDistractors,
  RETIRE_MAX_CHOSEN_SHARE,
  RETIRE_MIN_SHOWN,
  storeDistractors,
  syncCuratedDistractors,
} from "./recall/choice-options.js";
export type { EvaluateInput, EvaluateResult } from "./recall/evaluator.js";
export { evaluateRating } from "./recall/evaluator.js";
export type { PromptInput, RecallPrompt } from "./recall/prompter.js";
// Recall
export {
  BLOOM_VERBS,
  generateConceptFreeCue,
  generatePrompt,
} from "./recall/prompter.js";
export type {
  ReferenceFetcher,
  ResolvedReference,
  ResolveReferenceOptions,
  ResolveReviewContextOptions,
  ReviewContext,
} from "./recall/reference-resolver.js";
// NOTE: LLM integration is intentionally NOT part of the kernel. The kernel is
// AI-agnostic (zero LLM dependencies). The local-LLM client lives in the CLI
// layer at src/cli/llm/client.ts.
export {
  clearReviewContextCache,
  DEFAULT_REVIEW_CONTEXT_MAX_CHARS,
  matchesFilePath,
  normalizePath,
  REVIEW_CONTEXT_CACHE_TTL_MS,
  resolveReference,
  resolveReviewContext,
} from "./recall/reference-resolver.js";
export type {
  HandsFreeReviewOptions,
  SpokenReviewAction,
  VoiceAvailability,
  VoiceCapability,
  VoiceEngineDecision,
  VoiceEnginePlan,
  VoiceEnginePreference,
  VoiceEngineReason,
  VoiceEngineTier,
  VoiceEvaluationSpeech,
  VoiceLocale,
  VoicePort,
  VoiceReviewAdapter,
  VoiceReviewCard,
  VoiceTierAvailability,
} from "./recall/voice-review.js";
// Hands-free voice review (ADR 2026-07-31). Platform-free: the surfaces inject
// a VoicePort backed by native OS speech or a cloud stt/tts model entry.
export {
  DEFAULT_VOICE_ENGINE_PREFERENCE,
  HandsFreeReviewController,
  isVoiceEnginePreference,
  isVoiceModeUsable,
  parseSpokenAction,
  parseSpokenRating,
  planLeavesDevice,
  resolveVoiceEnginePlan,
  resolveVoiceLocale,
  VOICE_ENGINE_PREFERENCES,
} from "./recall/voice-review.js";
export type { CascadeBlockResult, UnblockResult } from "./scheduler/blocker.js";
export {
  cascadeBlock,
  lockLearnerRatings,
  unblockReady,
} from "./scheduler/blocker.js";
export type {
  AnswerFormat,
  TapCeilingResult,
} from "./scheduler/choice-ceiling.js";
export {
  ANSWER_FORMATS,
  applyTapCeiling,
  CHOICE_CEILING_DAYS,
  isAnswerFormat,
  isTapBounded,
} from "./scheduler/choice-ceiling.js";
export type {
  FSRSParameters,
  Rating,
  SchedulingCard,
} from "./scheduler/fsrs.js";
// Scheduler
export { createFSRS, currentRetrievability } from "./scheduler/fsrs.js";
export { interleave } from "./scheduler/interleaver.js";
export type {
  AdmitPresentationInput,
  CardPresentation,
  PresentationAdmission,
} from "./scheduler/presentation.js";
export {
  AtomSiblingOccupiedError,
  abandonPresentation,
  abandonUnconfirmedForSession,
  admitPresentation,
  admitPresentationInTransaction,
  CardNotDueError,
  CardNotReviewableError,
  cardAllowedForAtom,
  findPresentationByAttemptId,
  hostTimeZone,
  isValidTimeZone,
  localDayFormatter,
  localLearningDay,
  occupyingAtomCards,
  parseStoredTimestamp,
  resolvePresentationTimeZone,
  TIMEZONE_SETTING,
} from "./scheduler/presentation.js";
export type {
  ReviewFastCheck,
  ReviewQueue,
  ReviewQueueItem,
  ReviewQueueOptions,
  SessionOffer,
} from "./scheduler/queue.js";
export {
  buildReviewQueue,
  cardTextFields,
  getSessionOffer,
  parseReviewFastCheck,
  presentFastCheck,
  TIER1_FIRST_RULE,
} from "./scheduler/queue.js";
export type { BurySiblingResult } from "./scheduler/siblings.js";
export {
  burySiblingCards,
  nextLocalDay,
  unburySiblingCards,
} from "./scheduler/siblings.js";
export type {
  AutoRecallPin,
  StudyLearningMode,
  StudyLearningSettings,
  StudyWorkloadPreset,
  StudyWorkloadSettings,
  UpdateStudyLearningInput,
  UpdateStudyWorkloadInput,
} from "./scheduler/study-settings.js";
export {
  DEFAULT_STUDY_LEARNING_SETTINGS,
  DEFAULT_STUDY_WORKLOAD,
  getStudyLearningSettings,
  getStudyWorkloadSettings,
  isAutoRecallPin,
  isStudyLearningMode,
  isStudyWorkloadPreset,
  MAX_VOICE_TIMEOUT_SEC,
  MIN_VOICE_TIMEOUT_SEC,
  STUDY_LEARNING_MODES,
  STUDY_WORKLOAD_PRESETS,
  setStudyLearningSettings,
  setStudyWorkloadSettings,
} from "./scheduler/study-settings.js";
// Search
export type {
  HybridScoredToken,
  HybridSearchOptions,
} from "./search/hybrid.js";
export {
  cosineSimilarity,
  searchTokensHybrid,
} from "./search/hybrid.js";
export type {
  FoundationSuggestion,
  SuggestFoundationsOptions,
} from "./search/suggestions.js";
export { suggestFoundations } from "./search/suggestions.js";
export type {
  OsCommandRunner,
  OsSecretStore,
  OsSecretStoreKind,
  SecretBackend,
  SecretRef,
  SecretResolutionReason,
  StoredSecret,
} from "./secrets/index.js";
// Secret backends (vault references in credentials.json — ADR 2026-07-30b)
// and OS-protected storage (ADR 2026-10-08b D5)
export {
  BITWARDEN_SESSION_MAX_AGE_MS,
  bwChildEnv,
  clearSecretBackends,
  createBitwardenBackend,
  createOsSecretBackend,
  createOsSecretStore,
  currentBwSession,
  defaultOsSecretStore,
  ensureDefaultSecretBackends,
  forgetBwSession,
  getBwSessionMeta,
  getSecretBackend,
  isSecretRef,
  listSecretBackends,
  loadBwSession,
  OS_SECRET_SCHEME,
  osCommandRunner,
  parseSecretUri,
  registerSecretBackend,
  rememberBwSession,
  resetBwSessionForTests,
  resolveSecretUri,
  runOsCommand,
  SecretResolutionError,
  setOsSecretStoreForTests,
  unregisterSecretBackend,
} from "./secrets/index.js";
export {
  type ConfirmedAcademyProvider,
  confirmedProvider,
  confirmProvider,
  listConfirmedProviders,
  type ProviderChangedField,
  providerChange,
  removeConfirmedProvider,
  reviewSuppressedOrigins,
} from "./system/academy-providers.js";
export {
  confirmEndpoint,
  confirmedEndpointFor,
  isEndpointUnconfirmed,
  keyMaySendTo,
} from "./system/endpoint-confirmation.js";
export {
  distributeGlobalSkills,
  getPackageSkillPath,
  injectShellHooks,
} from "./system/hooks.js";
export type { TranslationKey } from "./system/i18n.js";
export { t } from "./system/i18n.js";
export type {
  CapabilityFlags,
  InstallConfig,
  InstallMode,
  LearningContentSource,
  MachineAgentConfig,
  MachineAiConfig,
  MachineCompanionConfig,
  MachineCompanionConfigUpdate,
  MachineKnowledgeMapConfig,
  MachineLearningContentConfig,
  MachineObservationConfig,
  MachineOnboardingConfig,
  MachineProviderRecord,
  MachineRoleBinding,
  MachineVoiceConfig,
  ModelCapability,
  ModelEntry,
  WorkspaceConfig,
  WorkspaceKind,
  WorkspaceSourceControl,
} from "./system/install-config.js";
export {
  ALL_CAPABILITIES,
  clearBitwardenSyncConfig,
  DEFAULT_OBSERVATION_RETENTION_DAYS,
  detectSyncProvider,
  emptyCapabilityFlags,
  ensureMachineAiModelsMigrated,
  ensureMachineProviderRolesSanitized,
  ensureObservationRetentionSince,
  getActiveWorkspace,
  getActiveWorkspaceContext,
  getActiveWorkspaceId,
  getAgentConnectAutoDone,
  getBitwardenSyncConfig,
  getCompanionCollapsed,
  getCompanionSelectedAntigravityEvaluatorId,
  getCompanionSelectedAntigravityModelId,
  getCompanionSelectedEvaluatorId,
  getCompanionSelectedUserId,
  getCompanionSelectedVscodeEvaluatorId,
  getCompanionSelectedVscodeModelId,
  getConfiguredWorkspaces,
  getInstallChannel,
  getInstallMode,
  getKnowledgeMapConfig,
  getLastRepairedVersion,
  getLearningContentSource,
  getMachineAiConfig,
  getMachineAiModels,
  getMachineCompanionConfig,
  getMachineId,
  getMachineVoicePreference,
  getObservationRetentionDays,
  getOnboardingDone,
  getOnboardingPersona,
  isBitwardenVaultEnabled,
  isInstallConfigUnreadable,
  isScreenObservationEnabled,
  loadInstallConfig,
  MAX_OBSERVATION_RETENTION_DAYS,
  migrateMachineRolesToModels,
  removeConfiguredWorkspace,
  resolveLearningContentSelection,
  saveConfiguredWorkspaces,
  saveInstallConfig,
  saveMachineAiConfig,
  saveMachineAiModels,
  saveMachineCompanionConfig,
  setActiveWorkspaceContext,
  setActiveWorkspaceId,
  setAgentConnectAutoDone,
  setBitwardenAutoSync,
  setBitwardenSyncConfig,
  setBitwardenVaultEnabled,
  setCompanionCollapsed,
  setCompanionSelectedAntigravityEvaluatorId,
  setCompanionSelectedAntigravityModelId,
  setCompanionSelectedEvaluatorId,
  setCompanionSelectedUserId,
  setCompanionSelectedVscodeEvaluatorId,
  setCompanionSelectedVscodeModelId,
  setInstallChannel,
  setInstallMode,
  setKnowledgeMapConfig,
  setLastRepairedVersion,
  setLearningContentSource,
  setMachineVoicePreference,
  setOnboardingDone,
  setOnboardingPersona,
  updateInstallConfig,
  updateMachineCompanionConfig,
  upsertConfiguredWorkspace,
} from "./system/install-config.js";
export type {
  InstallPlan,
  InstallResult,
  LocalLLMRunner,
  OllamaDetectionOptions,
} from "./system/installer.js";
export {
  hasCommand,
  installFastFlowLM,
  installOllama,
  installOpenCode,
  isOllamaInstalled,
  planOpenCodeInstall,
  prepareLocalModel,
  resolveOllamaCommand,
} from "./system/installer.js";
// Frontends import ./system/language-names.js directly rather than through this
// barrel: it is deliberately free of runtime dependencies, while the barrel
// reaches Node-only code a browser bundle cannot take.
export { LANGUAGE_NAMES, languageName } from "./system/language-names.js";
export type { SupportedLocale } from "./system/locale.js";
export { detectSystemLocale, normalizeLocale } from "./system/locale.js";
export type {
  LocalAiAcceleration,
  LocalAiHardware,
  LocalAiHardwareFingerprint,
  SystemProfile,
} from "./system/profiler.js";
// System Profiling & Onboarding
export {
  classifyLocalAiHardware,
  getSystemProfile,
  supportsLocalGeneration,
} from "./system/profiler.js";
export type { RepoPaths } from "./system/repos.js";
export {
  getRepoPaths,
  resolveAllBeliefPaths,
  resolveAllGoalPaths,
  resolveRepoPath,
} from "./system/repos.js";
export type {
  PathRefusalCode,
  ReadTrustedFileOptions,
  ResolvedTrustedPath,
} from "./system/trusted-paths.js";
export {
  addTrustedFolder,
  assertNoHiddenSegments,
  canonicalRoots,
  getTrustedFolders,
  isAcceptableRoot,
  isInside,
  MAX_SOURCE_FILE_BYTES,
  PATH_NOT_READABLE,
  PATH_OUTSIDE_TRUSTED_FOLDERS,
  PathRefusedError,
  readTrustedTextFile,
  removeTrustedFolder,
  resolveTrustedPath,
  samePath,
  TEXT_SOURCE_EXTENSIONS,
  TRUST_FOLDER_HINT,
  trustedRoots,
} from "./system/trusted-paths.js";
export type {
  InstallChannel,
  UpdateActionKind,
  UpdateDecision,
  UpdateStep,
  UpdateStepKind,
} from "./system/update-check.js";
export {
  compareVersions,
  decideUpdate,
  HOMEBREW_CASK,
  planUpdate,
  WINGET_PACKAGE_ID,
} from "./system/update-check.js";
export { embeddingsEndpointUrl } from "./util/embeddings-url.js";
export { endpointUrl, mapEndpointPath } from "./util/endpoint-url.js";
export { sha256Hex, sha256HexBytes } from "./util/sha256.js";
