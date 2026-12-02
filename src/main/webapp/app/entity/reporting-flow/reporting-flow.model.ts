export interface IReportingFlow {
  revisionId?: string;
  flowId?: string;
  sourceUniqueId?: string;
  insertedTimestamp?: string;
  arrivalDate?: string;
  revisionOrdinal?: number;
  totalRevisions?: number;
  isLatestRevision?: boolean;
  flowDateTime?: string;
  settlementDate?: string;
  pspId?: string;
  pspIntermediaryId?: string;
  paymentCount?: number;
  paidAmount?: number;
  dataArea?: 'ONLINE' | 'HISTORICAL' | 'ALL';
  creditorInstitutionId?: string;
  dateInserted?: string;
}

export interface IReportingFlowRevisionDetail {
  revisionId?: string;
  flowId?: string;
  insertedTimestamp?: string;
  flowDateTime?: string;
  settlementDate?: string;
  pspId?: string;
  pspIntermediaryId?: string;
  paidAmount?: number;
  creditorInstitutionId?: string;
  dateInserted?: string;
  paymentsCount?: number;
  revisionNumber?: number;
  totalFlowRevisions?: number;
  reason?: string;
  allDates?: string;

  //TODO check presence
  pspName?: string;
  pspIntermediaryName?: string;
}

export interface IReportingFlowRevisionPayment {
  recordId?: number;
  revisionId?: string;
  flowId?: string;
  iuv?: string;
  iur?: string | null;
  amount?: number;
  outcomeCode?: number | null;
  idsp?: number | null;
  flowDateTime?: string | null;
  pspId?: string | null;
  pspIntermediaryId?: string | null;
  insertedTimestamp?: string;
  creditorInstitutionId?: string | null;
  dateInserted?: string;
  paymentOutcomeDate?: string | null;
}

export interface IReportingFlowPageMetadata {
  page?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
}

export interface IReportingFlowRevisionPaymentsResponse {
  revision: IReportingFlowRevisionDetail;
  items: IReportingFlowRevisionPayment[];
  page: IReportingFlowPageMetadata;
}

export interface ReportingFlowRevisionPaymentSearchOptions {
  iuv?: string;
  iur?: string;
  amount?: number;
  page?: number;
  size?: number;
  sort?: string;
}

export interface ReportingFlowSearchOptions {
  paTransfer?: string;
  businessDayFrom?: string;
  businessDayTo?: string;
  page?: number;
  size?: number;
  sort?: string; //TODO flowSort on openapi 0.7
}

export interface ReportingFlowSearchRequest extends ReportingFlowSearchOptions {
  flowId: string;
}

export interface ReportingFlowOccurrenceByIuvRequest extends ReportingFlowSearchOptions {
  iuv: string;
}

export interface ReportingFlowOccurrenceByIurRequest extends ReportingFlowSearchOptions {
  iur: string;
}

export interface IReportedPaymentRow {
  recordId?: string;
  revisionId?: string;
  flowId?: string;
  sourceUniqueId?: string;
  iuv?: string;
  iur?: string;
  amount?: number;
  outcomeCode?: string;
  singlePaymentOutcomeTimestamp?: string;
  idsp?: number;
  flowDateTime?: string;
  pspId?: string;
  pspIntermediaryId?: string;
  insertedTimestamp?: string;
  creditorInstitutionId?: string;
  dateInserted?: string;
}

export interface IReportingFlowOccurrence {
  occurrenceId?: string;
  searchedBy?: 'IUV' | 'IUV_AND_FLOW_ID' | 'IUV_AND_CREDITOR_INSTITUTION' | 'IUR';
  searchedValue?: string;
  flow?: IReportingFlow;
  reportedPayment?: IReportedPaymentRow;
  revisionNumber?: number;
  totalFlowRevisions?: number;
}

export type IReportingFlowSearchResponse = IReportingFlow[];
export type IReportingFlowOccurrenceSearchResponse = IReportingFlowOccurrence[];
