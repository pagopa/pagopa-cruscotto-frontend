import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  GetOtherRevisionsResponse,
  IFlowRevisionDetailDTO,
  IFlowRevisionPaymentRequest,
  IFlowRevisionSummaryDTO,
  IReportedPaymentRowDTO,
  ISearchFlowsRequest,
  ISearchPaymentsRequest,
} from './reporting-flow.model';
import { ApplicationConfigService } from 'app/core/config/application-config.service';

@Injectable({ providedIn: 'root' })
export class ReportingFlowService {
  private readonly http = inject(HttpClient);
  private readonly applicationConfigService = inject(ApplicationConfigService);
  private readonly resourceUrl = this.applicationConfigService.getPaymentsEndpoint('api/fdr');

  //GET /fdr/flows
  searchFlows(req: ISearchFlowsRequest): Observable<HttpResponse<IFlowRevisionSummaryDTO[]>> {
    let params = this.toSearchParams(req);
    if (req.flowId) params = params.set('flowId', req.flowId);
    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    if (req.page) params = params.set('iur', req.page);
    if (req.sort) params = params.set('iur', req.sort[0]);
    if (req.size) params = params.set('iur', req.size);
    return this.http.get<IFlowRevisionSummaryDTO[]>(`${this.resourceUrl}//flows`, { params, observe: 'response' });
  }

  //GET /fdr/payments
  searchPayments(req: ISearchPaymentsRequest): Observable<HttpResponse<IReportedPaymentRowDTO[]>> {
    let params = this.toSearchParams(req);
    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    return this.http.get<IReportedPaymentRowDTO[]>(`${this.resourceUrl}/payments`, { params, observe: 'response' });
  }

  private toSearchParams(req: ISearchFlowsRequest | ISearchPaymentsRequest): HttpParams {
    let params = new HttpParams();
    if (req.businessDayFrom) params = params.set('businessDayFrom', req.businessDayFrom);
    if (req.businessDayTo) params = params.set('businessDayTo', req.businessDayTo);
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    if (req.sort) params = params.set('sort', req.sort);
    return params;
  }

  //GET /fdr/flow-revisions/{revisionId}
  getRevision(revisionId: string): Observable<IFlowRevisionDetailDTO> {
    return this.http.get<IFlowRevisionDetailDTO>(`${this.resourceUrl}/flow-revisions/${encodeURIComponent(revisionId)}`);
  }

  //GET /fdr/flow-revisions/{revisionId}/payments
  getRevisionPayments(req: IFlowRevisionPaymentRequest): Observable<HttpResponse<IReportedPaymentRowDTO[]>> {
    let params = new HttpParams();
    if (req.page != null) params = params.set('page', req.page);
    if (req.size != null) params = params.set('size', req.size);
    if (req.sort) params = params.set('sort', req.sort);
    return this.http.get<IReportedPaymentRowDTO[]>(`${this.resourceUrl}/flow-revisions/${encodeURIComponent(req.revisionId)}/payments`, {
      params,
      observe: 'response',
    });
  }

  //GET /fdr/flows/{flowId}/revisions
  getAllRevisions(flowId: string): Observable<GetOtherRevisionsResponse> {
    return this.http.get<GetOtherRevisionsResponse>(`${this.resourceUrl}/flows/${encodeURIComponent(flowId)}/revisions`);
  }

  //GET /fdr/flow-revisions/{revisionId}/export/{type}
  exportRevisionPayments(revisionId: string, type: string): Observable<Blob> {
    return this.http.get(`${this.resourceUrl}/flow-revisions/${encodeURIComponent(revisionId)}/export/${type == 'csv' ? 'csv' : 'excel'}`, {
      responseType: 'blob',
    });
  }
}
