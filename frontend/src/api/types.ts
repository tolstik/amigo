export type Period = "program" | "30d" | "90d" | "1y" | "all";

export interface SwimmingPoint {
  start_time: string;
  duration_seconds: number | null;
  distance_meters: number | null;
  kilocalories: number | null;
  average_bpm: number | null;
}

export interface SwimmingSession extends SwimmingPoint {
  id: string;
  end_time: string;
  active_duration_seconds: number | null;
  pace_seconds_per_100m: number | null;
  kilocalories: number | null;
  average_bpm: number | null;
  minimum_bpm: number | null;
  maximum_bpm: number | null;
  pool_length_meters: number | null;
  pool_lengths: number | null;
  stroke_style: "freestyle" | "breaststroke" | "backstroke" | "butterfly" | "medley" | null;
}

export interface SwimmingSeries {
  range: Period;
  summary: {
    workouts: number;
    duration_seconds: number | null;
    duration_seconds_count: number;
    distance_meters: number | null;
    distance_meters_count: number;
    kilocalories: number | null;
    kilocalories_count: number;
  };
  points: SwimmingPoint[];
  sessions: SwimmingSession[];
  next_offset: number | null;
  coverage: {
    status: "missing" | "partial" | "available" | "confirmed_empty";
    from: string | null;
    to: string;
    data_as_of: string | null;
    covered_days: number;
    total_days: number;
  };
}

export interface PlanSummary {
  startDate: string;
  startWeightKg: number;
  targetWeightKg: number;
  targetDate: string | null;
  plannedTodayKg: number | null;
  progressTodayPct: number | null;
}

export interface WeightSummary {
  latestKg: number | null;
  latestAt: string | null;
  smoothed7dKg: number | null;
  changeSinceStartKg: number | null;
  deviationFromPlanKg: number | null;
  latestDeviationFromPlanKg: number | null;
  isStale: boolean;
  progressPct: number | null;
  trend28dKg: number | null;
  trend42dKg: number | null;
  forecastDate: string | null;
  measurementDays30d: number | null;
}

export interface PressureSummary {
  latestSystolic: number | null;
  latestDiastolic: number | null;
  latestPulse: number | null;
  latestAt: string | null;
  avg7dSystolic: number | null;
  avg7dDiastolic: number | null;
  avg30dSystolic: number | null;
  avg30dDiastolic: number | null;
}

export interface CompositionSummary {
  fatPct: number | null;
  fatMassKg: number | null;
  leanMassKg: number | null;
  measuredAt: string | null;
}

export type SyncStatus = "ok" | "syncing" | "delayed" | "error" | "unknown";

export interface SyncSummary {
  status: SyncStatus;
  lastSuccessAt: string | null;
  nextSyncAt: string | null;
  source: string;
}

export type InsightTone = "positive" | "attention" | "neutral" | "achievement";

export interface Insight {
  id: string;
  title: string;
  text: string;
  tone: InsightTone;
  createdAt: string | null;
}

export interface MaintenanceState {
  phase: "loss" | "maintenance";
  targetReachedOn: string | null;
  bandLowKg: number | null;
  bandHighKg: number | null;
  bandStatus: "inside" | "above" | "below" | null;
}

export interface PlateauState {
  active: boolean;
  windowDays: number;
  thresholdKg: number;
  changeKg: number | null;
  from: string | null;
  to: string | null;
  reason: string | null;
}

export interface CircumferenceOverviewSummary {
  latestWaistCm: number | null;
  latestHipCm: number | null;
  measuredOn: string | null;
  waistChangeSinceFirstCm: number | null;
  hipChangeSinceFirstCm: number | null;
  count: number;
}

export interface WeekComparisonSummary {
  currentFrom: string | null;
  currentTo: string | null;
  previousFrom: string | null;
  previousTo: string | null;
  weightAvgKg: number | null;
  weightPrevAvgKg: number | null;
  weightDeltaKg: number | null;
  weightDays: number;
  weightPrevDays: number;
  stepsAvg: number | null;
  stepsPrevAvg: number | null;
  stepsDelta: number | null;
  stepsDays: number;
  stepsPrevDays: number;
  sleepAvgMinutes: number | null;
  sleepPrevAvgMinutes: number | null;
  sleepDeltaMinutes: number | null;
  sleepDays: number;
  sleepPrevDays: number;
  workouts: number;
  workoutsPrev: number;
}

export interface LabsReviewSummary {
  unverifiedDocuments: number;
  unverifiedResults: number;
  totalDocuments: number;
}

export interface Overview {
  generatedAt: string | null;
  plan: PlanSummary;
  maintenance: MaintenanceState;
  plateau: PlateauState;
  weight: WeightSummary;
  pressure: PressureSummary;
  composition: CompositionSummary;
  circumference?: CircumferenceOverviewSummary | null;
  weekComparison?: WeekComparisonSummary | null;
  labsReview?: LabsReviewSummary | null;
  sync: SyncSummary;
  insights: Insight[];
}

export interface SeriesMeta {
  range: Period;
  from: string | null;
  to: string | null;
  count: number;
  timezone: string;
}

export interface WeightPoint {
  measuredAt: string;
  weightKg: number;
  smoothed7dKg: number | null;
  plannedKg: number | null;
  forecastKg: number | null;
  forecastLowKg: number | null;
  forecastHighKg: number | null;
  isOutlier: boolean;
}

export interface WeightRawPoint {
  measuredAt: string;
  valueKg: number;
}

export interface WeightProjectionPoint {
  measuredAt: string;
  forecastKg: number;
  forecastLowKg: number | null;
  forecastHighKg: number | null;
}

export interface WeightPlanPoint {
  measuredAt: string;
  plannedKg: number;
}

export interface PeriodWeightPoint {
  startDate: string;
  endDate: string;
  periodEndDate: string;
  planStartDate: string;
  plannedStartKg: number | null;
  plannedEndKg: number | null;
  plannedToDateKg: number | null;
  plannedFullChangeKg: number | null;
  actualStartDate: string | null;
  actualEndDate: string | null;
  actualStartKg: number | null;
  actualEndKg: number | null;
  plannedObservedChangeKg: number | null;
  actualAvgKg: number | null;
  actualMinKg: number | null;
  plannedAvgKg: number | null;
  actualChangeKg: number | null;
  plannedChangeKg: number | null;
  deviationFromPlanKg: number | null;
  measurementDays: number;
  sampleCount: number;
  outlierDays: number;
  isPartial: boolean;
}

export type WeeklyWeightPoint = PeriodWeightPoint;
export type MonthlyWeightPoint = PeriodWeightPoint;

export interface PressurePoint {
  measuredAt: string;
  systolic: number;
  diastolic: number;
  pulse: number | null;
  pulsePressure: number | null;
  sessionSize: number;
  periodOfDay: "morning" | "evening" | "other";
}

export interface CompositionPoint {
  measuredAt: string;
  fatPct: number | null;
  fatMassKg: number | null;
  leanMassKg: number | null;
}

export interface CircumferencePoint {
  measuredOn: string;
  waistCm: number | null;
  hipCm: number | null;
}

export interface CircumferenceSeriesResponse extends SeriesResponse<CircumferencePoint> {
  unit: "cm";
}

export interface SeriesResponse<T> {
  points: T[];
  meta: SeriesMeta;
}

export interface WeightSeriesResponse extends SeriesResponse<WeightPoint> {
  raw: WeightRawPoint[];
  projection: WeightProjectionPoint[];
  planProjection: WeightPlanPoint[];
  weekly: WeeklyWeightPoint[];
  monthly: MonthlyWeightPoint[];
}

export interface PressureStats {
  avgSystolic: number | null;
  avgDiastolic: number | null;
  avgPulse: number | null;
  minSystolic: number | null;
  maxSystolic: number | null;
  minDiastolic: number | null;
  maxDiastolic: number | null;
  variabilitySystolic: number | null;
  variabilityDiastolic: number | null;
  sessions: number;
}

export interface PressureSeriesResponse extends SeriesResponse<PressurePoint> {
  stats7d: PressureStats;
  stats30d: PressureStats;
}

export interface ActivityPoint {
  measuredAt: string;
  steps: number | null;
  distanceKm: number | null;
  activeCaloriesKcal: number | null;
  totalCaloriesKcal: number | null;
  activeMinutes: number | null;
  workoutMinutes: number | null;
  workouts: number;
}

export interface WeeklyActivityPoint {
  startDate: string;
  endDate: string;
  actualSteps: number | null;
  baselineSteps: number | null;
  actualActiveMinutes: number | null;
  baselineActiveMinutes: number | null;
  actualWorkoutMinutes: number | null;
  workouts: number;
  coverageDays: number;
  isPartial: boolean;
}

export interface ActivitySummary {
  latestDate: string | null;
  steps: number | null;
  baselineSteps: number | null;
  distanceKm: number | null;
  activeCaloriesKcal: number | null;
  activeMinutes: number | null;
  workouts7d: number;
  dataAsOf: string | null;
}

export interface HealthCorrelation {
  metric: string;
  target: string;
  coefficient: number;
  fullOverlappingWeeks: number;
  disclaimer: string;
}

export interface ActivitySeriesResponse extends SeriesResponse<ActivityPoint> {
  weekly: WeeklyActivityPoint[];
  summary: ActivitySummary;
  correlations: HealthCorrelation[];
}

export interface RecoveryPoint {
  measuredAt: string;
  sleepMinutes: number | null;
  deepSleepMinutes: number | null;
  remSleepMinutes: number | null;
  awakeMinutes: number | null;
  restingHeartRateBpm: number | null;
  averageHeartRateBpm: number | null;
  minimumHeartRateBpm: number | null;
  maximumHeartRateBpm: number | null;
  hrvRmssdMs: number | null;
  spo2Pct: number | null;
  vo2Max: number | null;
}

export interface HeartRateHourlyPoint {
  measuredAt: string;
  averageBpm: number;
  minimumBpm: number;
  maximumBpm: number;
  sampleCount: number;
}

export interface RecoverySummary {
  sleepDate: string | null;
  heartRateDate: string | null;
  restingHeartRateDate: string | null;
  hrvDate: string | null;
  spo2Date: string | null;
  latestDate: string | null;
  sleepMinutes: number | null;
  baselineSleepMinutes: number | null;
  averageHeartRateBpm: number | null;
  minimumHeartRateBpm: number | null;
  maximumHeartRateBpm: number | null;
  restingHeartRateBpm: number | null;
  baselineRestingHeartRateBpm: number | null;
  hrvRmssdMs: number | null;
  baselineHrvRmssdMs: number | null;
  spo2Pct: number | null;
  dataAsOf: string | null;
}

export interface RecoverySeriesResponse extends SeriesResponse<RecoveryPoint> {
  heartRateHourly: HeartRateHourlyPoint[];
  summary: RecoverySummary;
  availableMetrics: string[];
  correlations: HealthCorrelation[];
}

export interface AiNarrativeItem {
  scope?: string;
  id: string;
  title: string;
  text: string;
  evidenceIds: string[];
}

export interface EvidenceTarget {
  path: string | null;
  available: boolean;
}

export interface EvidenceDescriptor {
  key: string;
  kind: string;
  metric: string;
  label: string;
  value: number | string | boolean | null;
  text: string | null;
  comparator: string | null;
  unit: string | null;
  observedOn: string | null;
  period: string | null;
  rangeStart: string | null;
  rangeEnd: string | null;
  count: number | null;
  referenceLow: number | null;
  referenceHigh: number | null;
  referenceText: string | null;
  referenceStatus: string | null;
  verification: string | null;
  target: EvidenceTarget;
}

export type EvidenceMap = Record<string, EvidenceDescriptor>;

export type AiAnalysisStatus = "fresh" | "stale" | "unavailable" | "pending";

export interface AiAnalysis {
  analysisId: number | null;
  status: AiAnalysisStatus;
  headline: string | null;
  summary: string | null;
  insights: AiNarrativeItem[];
  recommendations: AiNarrativeItem[];
  limitations: string[];
  generatedAt: string | null;
  dataAsOf: string | null;
  model: string | null;
  evidence: EvidenceMap;
}

export interface AuthSession {
  authenticated: true;
  username: string;
  expires_at: string;
}

export interface UserProfile {
  birth_date: string | null;
  reference_sex: "male" | "female" | "unspecified" | null;
  height_cm: number;
  ai_data_consent_version: string | null;
  ai_data_consent_at: string | null;
}

export interface MedicationPressureWindow {
  from: string;
  to: string;
  sessions: number;
  systolic_mean: number | null;
  diastolic_mean: number | null;
  complete?: boolean;
}

export interface MedicationPressureComparison {
  window_days: number;
  before: MedicationPressureWindow;
  after: MedicationPressureWindow;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  schedule: string | null;
  started_on?: string | null;
  stopped_on?: string | null;
  is_current?: boolean | null;
  pressure_comparison?: MedicationPressureComparison | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type LabStatus = "within_reference" | "below_reference" | "above_reference" | "outside_reference" | "indeterminate";

export interface LabResult {
  id: string;
  document_id: string;
  analyte_id: string | null;
  analyte_name: string;
  value_numeric: number | null;
  value_text: string | null;
  comparator: string | null;
  unit: string | null;
  observed_on: string | null;
  specimen: string | null;
  method: string | null;
  reference_low: number | null;
  reference_high: number | null;
  reference_text: string | null;
  reference_source: "laboratory" | "catalog" | "user" | "none";
  laboratory_flag: string | null;
  status: LabStatus;
  verification_status: "unverified" | "verified" | "corrected";
  source_page: number | null;
  deleted: boolean;
}

export interface LabAnalyteGuide {
  summary: string;
  why_tested: string;
  low_meaning: string;
  high_meaning: string;
  version: string;
  reviewed_on: string;
  source: "catalog" | "ai_generated" | "pending";
}

export interface LabResultInput {
  analyte_name: string;
  value_numeric: number | null;
  value_text: string | null;
  comparator: "<" | "<=" | "=" | ">=" | ">" | null;
  unit: string | null;
  observed_on: string | null;
  specimen: string | null;
  method: string | null;
  reference_low: number | null;
  reference_high: number | null;
  reference_text: string | null;
  source_page?: number | null;
}

export interface LabDocument {
  id: string;
  filename: string;
  media_type: string;
  size_bytes: number;
  status: "queued" | "processing" | "complete" | "failed";
  processing_stage: "queued" | "reading" | "extracting" | "complete" | "failed";
  progress_percent: number;
  queue_position: number | null;
  verified: boolean;
  page_count: number | null;
  error_code: string | null;
  created_at: string;
  completed_at: string | null;
  result_count: number;
  extracted_text?: string | null;
  pages?: Array<{ page: number; text: string }> | null;
  results?: LabResult[];
}

export type StudyModality = "ultrasound" | "mri" | "ct" | "xray" | "ecg" | "other";

export interface StudyDocument {
  id: string;
  filename: string;
  media_type: string;
  size_bytes: number;
  modality: StudyModality;
  title: string | null;
  observed_on: string | null;
  status: "queued" | "processing" | "complete" | "failed";
  processing_stage: "queued" | "reading" | "structuring" | "complete" | "failed";
  progress_percent: number;
  queue_position: number | null;
  verified: boolean;
  page_count: number | null;
  error_code: string | null;
  created_at: string;
  completed_at: string | null;
  findings: string[];
  conclusion: string | null;
  extracted_text?: string | null;
}

export interface AssistantSegment {
  text: string;
  evidence_keys: string[];
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  status: "queued" | "streaming" | "validating" | "complete" | "failed";
  content: string;
  draft_segments: AssistantSegment[];
  evidence_keys: string[];
  evidence: EvidenceMap;
  error_code: string | null;
  created_at: string;
  updated_at: string;
}

export type DataQualityRange = "30d" | "90d";
export type DataQualityDayState = "available" | "confirmed_empty" | "missing";
export type DataQualityMetricStatus = DataQualityDayState | "partial";
export type DataSourceStatus = "healthy" | "pending" | "delayed" | "error" | "not_configured";

export interface DataQualitySource {
  key: string;
  status: DataSourceStatus;
  lastSuccessAt: string | null;
  dataAsOf: string | null;
}

export interface DataQualityDay {
  date: string;
  state: DataQualityDayState;
  source: string | null;
}

export interface DataQualityCoverage {
  known: number;
  withValues: number;
  withings: number;
  miFitness: number;
  healthConnect: number;
  confirmedEmpty: number;
  missing: number;
}

export interface DataQualityMetric {
  key: string;
  family: string;
  sourcePolicy: string;
  status: DataQualityMetricStatus;
  latestDate: string | null;
  latestSource: string | null;
  observationDays: number;
  coverage: DataQualityCoverage;
  days: DataQualityDay[];
}

export interface DataQualityResponse {
  range: DataQualityRange;
  from: string;
  to: string;
  timezone: string;
  generatedAt: string | null;
  sources: DataQualitySource[];
  metrics: DataQualityMetric[];
}

export type DoctorReportPeriod = "30d" | "90d" | "1y";
export type DoctorReportSection = "summary" | "medications" | "weight" | "circumference" | "pressure" | "activity" | "recovery" | "labs" | "studies" | "ai";

export interface DoctorReportMeta {
  createdAt: string | null;
  period: DoctorReportPeriod;
  from: string | null;
  to: string | null;
  timezone: string;
  unverifiedLabsCount: number;
}

export interface DoctorReportLabItem {
  analyte: string;
  value: string;
  observedOn: string | null;
  reference: string | null;
  status: LabStatus;
  verificationStatus: "unverified" | "verified" | "corrected";
}

export interface DoctorReportStudyItem {
  modality: StudyModality;
  observedOn: string | null;
  findings: string[];
  conclusion: string | null;
}

export interface DoctorReportAiItem {
  title: string;
  text: string;
  evidenceIds: string[];
}

export interface DoctorReportMedication {
  name: string;
  dosage: string;
  schedule: string | null;
}

export interface DoctorReportPreview {
  meta: DoctorReportMeta;
  summary: Record<string, unknown> | null;
  medications: DoctorReportMedication[] | null;
  weight: WeightSeriesResponse | null;
  circumference: CircumferenceSeriesResponse | null;
  pressure: PressureSeriesResponse | null;
  activity: ActivitySeriesResponse | null;
  recovery: RecoverySeriesResponse | null;
  labs: DoctorReportLabItem[] | null;
  studies: DoctorReportStudyItem[] | null;
  ai: DoctorReportAiItem[] | null;
}

export interface DoctorReport {
  id: string;
  period: DoctorReportPeriod;
  sections: DoctorReportSection[];
  preview: DoctorReportPreview;
  pageCount: number;
  sizeBytes: number;
  createdAt: string;
  expiresAt: string;
  downloadUrl: string;
  htmlDownloadUrl: string;
  htmlSizeBytes: number;
}

export type NoteCategory = "illness" | "holiday" | "travel" | "medication" | "stress" | "other";

export interface DayNote {
  id: string;
  day: string;
  category: NoteCategory;
  text: string;
  updatedAt: string | null;
}

export interface DailyCheckin {
  day: string;
  energy: number | null;
  hunger: number | null;
  mood: number | null;
}

export interface CheckinCorrelation {
  metric: string;
  target: string;
  coefficient: number;
  pairedDays: number;
  disclaimer: string;
}

export interface CheckinsResponse {
  today: string | null;
  items: DailyCheckin[];
  correlations: CheckinCorrelation[];
}

export interface Milestone {
  id: string;
  kind: "weight_loss" | "target" | "bmi";
  label: string;
  thresholdKg: number;
  achievedOn: string | null;
  achievedKg: number | null;
}

export interface BestPeriod {
  startDate: string;
  endDate: string;
  changeKg: number;
}

export interface MilestonesResponse {
  items: Milestone[];
  next: (Milestone & { remainingKg: number | null }) | null;
  streaks: { currentDays: number; longestDays: number; longestEnd: string | null };
  bestWeek: BestPeriod | null;
  bestMonth: BestPeriod | null;
  plateau: PlateauState;
}
