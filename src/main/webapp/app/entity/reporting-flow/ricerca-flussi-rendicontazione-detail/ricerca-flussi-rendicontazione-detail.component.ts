import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, effect, inject, input, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { IFlowRevisionDetailDTO, IFlowRevisionNavigationDTO, IReportedPaymentRowDTO } from '../reporting-flow.model';
import { ResolveFn, Router, RouterLink } from '@angular/router';
import { ReportingFlowService } from '../reporting-flow.service';
import { catchError, EMPTY, finalize, Subscription } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TOTAL_COUNT_RESPONSE_HEADER } from 'app/config/pagination.constants';
import TranslateDirective from 'app/shared/language/translate.directive';

@Component({
  selector: 'jhi-ricerca-flussi-rendicontazione-detail',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatExpansionModule,
    MatIconModule,
    MatInputModule,
    MatDatepickerModule,
    MatSortModule,
    MatPaginatorModule,
    MatTableModule,
    MatTabsModule,
    MatTooltipModule,
    MatSelectModule,
    TranslateModule,
    TranslateDirective,
    DatePipe,
    CurrencyPipe,
    RouterLink,
  ],
  templateUrl: './ricerca-flussi-rendicontazione-detail.component.html',
  styleUrl: './ricerca-flussi-rendicontazione-detail.component.scss',
})
export class RicercaFlussiRendicontazioneDetailComponent implements OnInit {
  flow = input.required<IFlowRevisionDetailDTO>();
  dataSource: IReportedPaymentRowDTO[] = [];
  displayedColumns = ['iuv', 'iur', 'amount', 'idsp', 'outcomeCode', 'paymentOutcomeDate'];
  page = 0;
  pageSize = 10;
  sort: string = '';
  resultsLength = 0;
  isLoadingCSV = false;
  isLoadingExcel = false;
  isLoadingResults = false;
  isLoadingRevisions = false;
  revisions: IFlowRevisionNavigationDTO[] = [];

  private readonly reportingFlowService = inject(ReportingFlowService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private paymentSubscription?: Subscription;

  constructor() {
    effect(() => {
      const revisionId = this.flow().revisionId;
      if (revisionId) {
        this.getPayments({ pageIndex: 0, pageSize: 10, length: 0 });
      }
    });
  }

  ngOnInit(): void {
    this.getRevisions();
  }

  getPayments(page?: PageEvent, sort?: Sort) {
    this.paymentSubscription?.unsubscribe();
    this.isLoadingResults = true;
    if (sort) this.sort = `${sort.active},${sort.direction}`;
    this.paymentSubscription = this.reportingFlowService
      .getRevisionPayments({
        revisionId: this.flow().revisionId!,
        page: page ? page.pageIndex : 0,
        size: page ? page.pageSize : 20,
        sort: this.sort,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoadingResults = false)),
      )
      .subscribe({
        next: response => {
          this.dataSource = response.body ?? [];
          this.resultsLength = Number(response.headers.get(TOTAL_COUNT_RESPONSE_HEADER)) || 0;
        },
        error: error => {
          this.dataSource = [];
          console.error(error);
        },
      });
  }

  getRevisions(): void {
    const revisionId = this.flow().revisionId;
    if (!revisionId) {
      console.error('Cannot load revisions: the current flow has no revision ID.');
      return;
    }

    this.isLoadingRevisions = true;
    this.reportingFlowService.getAllRevisions(this.flow().flowId!).subscribe({
      next: data => {
        this.revisions = data.revisions;
        this.isLoadingRevisions = false;
      },
      error: error => {
        this.isLoadingRevisions = false;
        console.error(error);
      },
    });
  }

  switchRevision(revisionId: string): void {
    if (revisionId && revisionId !== this.flow().revisionId) {
      void this.router.navigate(['/entity/reporting-flow', revisionId]);
    }
  }

  exportRevisionPayments(type: string): void {
    const revisionId = this.flow().revisionId;
    if (type == 'csv') this.isLoadingCSV = true;
    if (type == 'xls') this.isLoadingExcel = true;
    if (!revisionId) {
      console.error('Cannot export payments: the flow has no revision ID.');
      return;
    }

    this.reportingFlowService.exportRevisionPayments(revisionId, type).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `reporting-flow-${revisionId}.${type}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      },
      error: error => console.error(error),
      complete: () => {
        this.isLoadingCSV = false;
        this.isLoadingExcel = false;
      },
    });
  }
}

export const flowResolver: ResolveFn<IFlowRevisionDetailDTO> = route => {
  const service = inject(ReportingFlowService);
  const router = inject(Router);
  const id = route.paramMap.get('id')!;

  return service.getRevision(id).pipe(
    catchError(() => {
      router.navigate(['/404']);
      return EMPTY;
    }),
  );
};
