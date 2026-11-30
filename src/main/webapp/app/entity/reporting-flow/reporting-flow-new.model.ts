export interface FlowRevisionSummary {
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

  //TODO check presence
  pspName?: string;
  pspIntermediaryName?: string;
  creditorInstitutionName?: string;
}

export interface FlowRevisionDetail extends FlowRevisionSummary {
  reason?: string;
  allDates?: string;
}

export interface ReportedPaymentPage {
  revision: FlowRevisionDetail;
  items: FlowRevisionPayment[];
  page: PageMetadata;
}

export interface FlowRevisionPayment {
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

  //TODO check presence
  pspName?: string;
  pspIntermediaryName?: string;
  creditorInstitutionName?: string;
}

export interface PageMetadata {
  page?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
}
