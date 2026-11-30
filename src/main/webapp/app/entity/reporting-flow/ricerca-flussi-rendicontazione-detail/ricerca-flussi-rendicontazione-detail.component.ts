import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { IReportingFlowRevisionDetail } from '../reporting-flow.model';
import { ResolveFn, Router } from '@angular/router';
import { ReportingFlowService } from '../reporting-flow.service';
import { catchError, EMPTY } from 'rxjs';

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
    TranslateModule,
    DatePipe,
    CurrencyPipe,
  ],
  templateUrl: './ricerca-flussi-rendicontazione-detail.component.html',
  styleUrl: './ricerca-flussi-rendicontazione-detail.component.scss',
})
export class RicercaFlussiRendicontazioneDetailComponent {
  flow = input.required<IReportingFlowRevisionDetail>();
  dataSource = [];
  displayedColumns = ['iuv', 'iur', 'idTransfer'];
  tableState = {
    page: 0,
    pageSize: 10,
    resultsLength: 0,
    isLoadingResults: false,
  };

  getPayments(page: PageEvent) {}
}

export const flowResolver: ResolveFn<IReportingFlowRevisionDetail> = route => {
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
