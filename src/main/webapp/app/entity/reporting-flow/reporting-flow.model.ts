//GET /fdr/flows
export interface ISearchFlowsRequest {
  flowId?: string;
  iur?: string;
  iuv?: string;
  creditorInstitutionId?: string;
  businessDayFrom?: string; // date
  businessDayTo?: string; // date
  page?: number;
  size?: number;
  sort?: string;
}

export interface IFlowRevisionSummaryDTO {
  revisionId?: string; // UUID
  flowId?: string;
  insertedTimestamp?: string; // date-time
  flowDateTime?: string; // date-time
  settlementDate?: string; // date-time
  pspCode?: string;
  pspDescription?: string | null;
  pspIntermediaryCode?: string;
  pspIntermediaryDescription?: string | null;
  paidAmount?: number;
  creditorInstitutionId?: string;
  creditorInstitutionDescription?: string | null;
  dateInserted?: string; // date
  paymentsCount?: number; // int32
  revisionNumber?: number; // int32
  totalFlowRevisions?: number; // int32
}

//GET /fdr/payments
export interface ISearchPaymentsRequest {
  iuv?: string;
  iur?: string;
  creditorInstitutionId?: string;
  businessDayFrom?: string; // date
  businessDayTo?: string; // date
  page?: number;
  size?: number;
  sort?: string;
}

//GET /fdr/flows/{flowId}/revisions - elenco degli UUID reali (`UNIQUE_ID`) delle revisioni dello stesso ID_FLUSSO
export interface GetOtherRevisionsResponse {
  flowId?: string;
  totalFlowRevisions: number;
  revisions: IFlowRevisionNavigationDTO[];
}

export interface IFlowRevisionNavigationDTO {
  revisionId: string;
  revisionNumber: number;
  insertedTimestamp: string;
}

//GET /fdr/flow-revisions/{revisionId}
export interface IFlowRevisionDetailDTO extends IFlowRevisionSummaryDTO {
  /** CAUSALE, limitata dal writer a 30 code point Unicode. */
  reason?: string;
  /** Rappresentazione testuale ALL_DATES. */
  allDates?: string;
}

//GET /fdr/flow-revisions/{revisionId}/payments
export interface IFlowRevisionPaymentRequest {
  revisionId: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface IReportedPaymentRowDTO {
  recordId?: number /** ID tecnico int64 della riga, non IUV/IUR. */;
  revisionId?: string;
  flowId?: string;
  iuv?: string;
  iur?: string;
  amount?: number;
  outcomeCode?: number;
  paymentOutcomeDate?: string;
  idsp?: number;
  flowDateTime?: string;
  pspCode?: string;
  pspDescription?: string | null;
  pspIntermediaryCode?: string;
  pspIntermediaryDescription?: string | null;
  insertedTimestamp?: string;
  creditorInstitutionId?: string;
  creditorInstitutionDescription?: string | null;
  dateInserted?: string;
}

/**
 * Esiti documentati:
 * GET /fdr/flows: 200 FlowRevisionSummaryDTO[] + X-Total-Count;
 *   400 query non valida (anche nessuno/piu' identificativi); 500 errore server.
 * GET /fdr/payments: 200 ReportedPaymentRowDTO[] + X-Total-Count;
 *   400 query non valida; 500 errore server.
 * GET /fdr/flow-revisions/{revisionId}: 200 FlowRevisionDetailDTO;
 *   400 UUID non valido; 404 assente/non consultabile; 500 errore server.
 * GET /fdr/flow-revisions/{revisionId}/payments:
 *   200 ReportedPaymentRowDTO[] + X-Total-Count;
 *   400 query non valida; 404 revisione assente/non consultabile; 500 errore server.
 * GET /fdr/flow-revisions/{revisionId}/export: 200 CSV binario (Blob);
 *   400 richiesta non valida; 404 assente/non consultabile; 500 errore server.
 * GET /fdr/flows/{flowId}/revisions: 200 FlowRevisionNavigationDTO;
 *   400 flowId non valido; 404 flusso non trovato.
 * Le risposte 4XX/5XX generiche sono dichiarate come ProblemDetailWithCause
 * per i primi cinque endpoint; per la navigazione non e' definito un body errore.
 * Nessun header di filename e' garantito dal contratto export.
 */
