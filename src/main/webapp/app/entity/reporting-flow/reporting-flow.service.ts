import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import {
  IReportingFlowOccurrenceSearchResponse,
  IReportingFlowRevisionDetail,
  IReportingFlowRevisionPaymentsResponse,
  IReportingFlowSearchResponse,
  ReportingFlowOccurrenceByIurRequest,
  ReportingFlowOccurrenceByIuvRequest,
  ReportingFlowOccurrenceSearchOptions,
  ReportingFlowRevisionPaymentSearchOptions,
} from './reporting-flow.model';

@Injectable({ providedIn: 'root' })
export class ReportingFlowService {
  private readonly http = inject(HttpClient);
  private readonly resourceUrl = inject(ApplicationConfigService).getPaymentsEndpoint('api/fdr/flows');
  private readonly flowRevisionsUrl = inject(ApplicationConfigService).getPaymentsEndpoint('api/fdr/flow-revisions');
  private readonly occurrencesUrl = inject(ApplicationConfigService).getPaymentsEndpoint('api/fdr/occurrences');

  search(req: {
    flowId?: string;
    arrivalFrom?: string;
    arrivalTo?: string;
    paTransfer?: string;
    iuv?: string;
    iur?: string;
    scope?: string;
    creditorInstitutionId?: string;
    page?: number;
    size?: number;
    sort?: string;
  }): Observable<IReportingFlowSearchResponse> {
    let params = new HttpParams();

    if (req.flowId) params = params.set('flowId', req.flowId);
    if (req.arrivalFrom) params = params.set('arrivalFrom', req.arrivalFrom);
    if (req.arrivalTo) params = params.set('arrivalTo', req.arrivalTo);
    if (req.paTransfer) params = params.set('paTransfer', req.paTransfer);
    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    if (req.scope) params = params.set('scope', req.scope);
    if (req.creditorInstitutionId) params = params.set('creditorInstitutionId', req.creditorInstitutionId);
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);

    return this.http.get<IReportingFlowSearchResponse>(this.resourceUrl, { params });
  }

  getRevision(revisionId: string): Observable<IReportingFlowRevisionDetail> {
    return this.http.get<IReportingFlowRevisionDetail>(`${this.flowRevisionsUrl}/${encodeURIComponent(revisionId)}`);
  }

  searchRevisionPayments(
    revisionId: string,
    req: ReportingFlowRevisionPaymentSearchOptions = {},
  ): Observable<IReportingFlowRevisionPaymentsResponse> {
    let params = new HttpParams();

    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    if (req.amount != null) params = params.set('amount', req.amount);
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    if (req.sort) params = params.set('sort', req.sort);

    return this.http.get<IReportingFlowRevisionPaymentsResponse>(`${this.flowRevisionsUrl}/${encodeURIComponent(revisionId)}/payments`, {
      params,
    });
  }

  searchOccurrencesByIuv(req: ReportingFlowOccurrenceByIuvRequest): Observable<IReportingFlowOccurrenceSearchResponse> {
    let params = this.toOccurrenceSearchParams(req).set('iuv', req.iuv);
    if (req.flowId) params = params.set('flowId', req.flowId);

    return this.http.get<IReportingFlowOccurrenceSearchResponse>(`${this.occurrencesUrl}/by-iuv`, { params });
  }

  searchOccurrencesByIur(req: ReportingFlowOccurrenceByIurRequest): Observable<IReportingFlowOccurrenceSearchResponse> {
    const params = this.toOccurrenceSearchParams(req).set('iur', req.iur);

    return this.http.get<IReportingFlowOccurrenceSearchResponse>(`${this.occurrencesUrl}/by-iur`, { params });
  }

  private toOccurrenceSearchParams(req: ReportingFlowOccurrenceSearchOptions): HttpParams {
    let params = new HttpParams();

    if (req.arrivalFrom) params = params.set('arrivalFrom', req.arrivalFrom);
    if (req.arrivalTo) params = params.set('arrivalTo', req.arrivalTo);
    if (req.scope) params = params.set('scope', req.scope);
    if (req.creditorInstitutionId) params = params.set('creditorInstitutionId', req.creditorInstitutionId);
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    req.sort?.forEach(sort => (params = params.append('sort', sort)));

    return params;
  }
}
