import { HttpClient, HttpErrorResponse, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import dayjs from 'dayjs/esm';
import { catchError, Observable, of } from 'rxjs';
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
import { DATE_FORMAT } from 'app/config/input.constants';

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
    return this.http
      .get<IFlowRevisionSummaryDTO[]>(`${this.resourceUrl}/flows`, { params, observe: 'response' })
      .pipe(catchError(error => this.handleNotFound<IFlowRevisionSummaryDTO>(error)));
  }

  //GET /fdr/payments
  searchPayments(req: ISearchPaymentsRequest): Observable<HttpResponse<IReportedPaymentRowDTO[]>> {
    let params = this.toSearchParams(req);
    if (req.iuv) params = params.set('iuv', req.iuv);
    if (req.iur) params = params.set('iur', req.iur);
    return this.http
      .get<IReportedPaymentRowDTO[]>(`${this.resourceUrl}/payments`, { params, observe: 'response' })
      .pipe(catchError(error => this.handleNotFound<IReportedPaymentRowDTO>(error)));
  }

  private toSearchParams(req: ISearchFlowsRequest | ISearchPaymentsRequest): HttpParams {
    let params = new HttpParams();
    if (req.businessDayFrom) params = params.set('businessDayFrom', dayjs(req.businessDayFrom).format(DATE_FORMAT));
    if (req.businessDayTo) params = params.set('businessDayTo', dayjs(req.businessDayTo).format(DATE_FORMAT));
    if (req.creditorInstitutionId) params = params.set('creditorInstitutionId', req.creditorInstitutionId);
    if (req.sort) params = params.set('sort', req.sort);
    if (req.page != null) params = params.set('page', req.page);
    // if (req.size != null) params = params.set('size', req.size);
    params = params.set('size', req.size ? req.size : 20);
    return params;
  }

  //GET /fdr/flow-revisions/{revisionId}
  getRevision(revisionId: string): Observable<IFlowRevisionDetailDTO> {
    return this.http.get<IFlowRevisionDetailDTO>(`${this.resourceUrl}/flow-revisions/${encodeURIComponent(revisionId)}`);
  }

  //GET /fdr/flow-revisions/{revisionId}/payments
  getRevisionPayments(req: IFlowRevisionPaymentRequest): Observable<HttpResponse<IReportedPaymentRowDTO[]>> {
    let params = new HttpParams();
    if (req.sort) params = params.set('sort', req.sort);
    if (req.page != null) params = params.set('page', req.page);
    // if (req.size != null) params = params.set('size', req.size);
    params = params.set('size', req.size ? req.size : 20);
    return this.http
      .get<IReportedPaymentRowDTO[]>(`${this.resourceUrl}/flow-revisions/${encodeURIComponent(req.revisionId)}/payments`, {
        params,
        observe: 'response',
      })
      .pipe(catchError(error => this.handleNotFound<IReportedPaymentRowDTO>(error)));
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

  private handleNotFound<T>(error: unknown): Observable<HttpResponse<T[]>> {
    if (error instanceof HttpErrorResponse && error.status === 404) {
      return of(new HttpResponse<T[]>({ body: [] }));
    }

    throw error;
  }
}
