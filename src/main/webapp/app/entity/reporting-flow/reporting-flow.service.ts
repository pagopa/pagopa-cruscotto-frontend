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
  ReportingFlowRevisionPaymentSearchOptions,
  ReportingFlowSearchOptions,
  ReportingFlowSearchRequest,
} from './reporting-flow.model';

@Injectable({ providedIn: 'root' })
export class ReportingFlowService {
  private readonly http = inject(HttpClient);
  private readonly resourceUrl = inject(ApplicationConfigService).getPaymentsEndpoint('api/fdr/flows');
  private readonly flowRevisionsUrl = inject(ApplicationConfigService).getPaymentsEndpoint('api/fdr/flow-revisions');
  private readonly occurrencesUrl = inject(ApplicationConfigService).getPaymentsEndpoint('api/fdr/occurrences');

  searchFlows(req: ReportingFlowSearchRequest): Observable<IReportingFlowSearchResponse> {
    const params = this.toSearchParams(req).set('flowId', req.flowId);
    return this.http.get<IReportingFlowSearchResponse>(this.resourceUrl, { params });
  }

  searchOccurrencesByIuv(req: ReportingFlowOccurrenceByIuvRequest): Observable<IReportingFlowOccurrenceSearchResponse> {
    const params = this.toSearchParams(req).set('iuv', req.iuv);
    return this.http.get<IReportingFlowOccurrenceSearchResponse>(`${this.occurrencesUrl}/by-iuv`, { params });
  }

  searchOccurrencesByIur(req: ReportingFlowOccurrenceByIurRequest): Observable<IReportingFlowOccurrenceSearchResponse> {
    const params = this.toSearchParams(req).set('iur', req.iur);
    return this.http.get<IReportingFlowOccurrenceSearchResponse>(`${this.occurrencesUrl}/by-iur`, { params });
  }

  private toSearchParams(req: ReportingFlowSearchOptions): HttpParams {
    let params = new HttpParams();
    if (req.businessDayFrom) params = params.set('businessDayFrom', req.businessDayFrom);
    if (req.businessDayTo) params = params.set('businessDayTo', req.businessDayTo);
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    if (req.sort) params = params.set('sort', req.sort);
    return params;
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
}
