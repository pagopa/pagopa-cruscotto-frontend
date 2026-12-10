import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  GetOtherRevisionsResponse,
  IFlowRevisionDetailDTO,
  IFlowRevisionNavigationDTO,
  IFlowRevisionPaymentRequest,
  IFlowRevisionSummaryDTO,
  IReportedPaymentRowDTO,
  ISearchFlowsRequest,
  ISearchPaymentsRequest,
} from './reporting-flow.model';

@Injectable({ providedIn: 'root' })
export class ReportingFlowService {
  private readonly http = inject(HttpClient);

  //GET /fdr/flows
  searchFlows(req: ISearchFlowsRequest): Observable<HttpResponse<IFlowRevisionSummaryDTO[]>> {
    let params = this.toSearchParams(req);
    if (req.flowId) params = params.set('flowId', req.flowId);
    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    return this.http.get<IFlowRevisionSummaryDTO[]>('api/fdr/flows', { params, observe: 'response' });
  }

  //GET /fdr/payments
  searchPayments(req: ISearchPaymentsRequest): Observable<HttpResponse<IReportedPaymentRowDTO[]>> {
    let params = this.toSearchParams(req);
    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    return this.http.get<IReportedPaymentRowDTO[]>('api/fdr/payments', { params, observe: 'response' });
  }

  private toSearchParams(req: ISearchFlowsRequest | ISearchPaymentsRequest): HttpParams {
    let params = new HttpParams();
    if (req.businessDayFrom) params = params.set('businessDayFrom', req.businessDayFrom);
    if (req.businessDayTo) params = params.set('businessDayTo', req.businessDayTo);
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    if (req.sort) params = params.set('sort', req.sort[0]);
    return params;
  }

  //GET /fdr/flow-revisions/{revisionId}
  getRevision(revisionId: string): Observable<IFlowRevisionDetailDTO> {
    return this.http.get<IFlowRevisionDetailDTO>(`api/fdr/flow-revisions/${encodeURIComponent(revisionId)}`);
  }

  //GET /fdr/flow-revisions/{revisionId}/payments
  getRevisionPayments(req: IFlowRevisionPaymentRequest): Observable<HttpResponse<IReportedPaymentRowDTO[]>> {
    let params = new HttpParams();
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    if (req.sort) params = params.set('sort', req.sort[0]);
    return this.http.get<IReportedPaymentRowDTO[]>(`api/fdr/flow-revisions/${encodeURIComponent(req.revisionId)}/payments`, {
      params,
      observe: 'response',
    });
  }

  //GET /fdr/flows/{flowId}/revisions
  getAllRevisions(flowId: string): Observable<GetOtherRevisionsResponse> {
    return this.http.get<GetOtherRevisionsResponse>(`api/fdr/flows/${encodeURIComponent(flowId)}/revisions`);
  }

  //GET /fdr/flow-revisions/{revisionId}/export
  exportRevisionPayments(revisionId: string): Observable<Blob> {
    return this.http.get(`api/fdr/flow-revisions/${encodeURIComponent(revisionId)}/export`, {
      responseType: 'blob',
    });
  }
}
