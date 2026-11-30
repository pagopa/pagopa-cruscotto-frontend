import { AfterViewInit, Component, inject, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReportingFlowService } from '../reporting-flow.service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { IReportingFlow, IReportingFlowSearchResponse } from '../reporting-flow.model';
import { merge, startWith, switchMap, catchError, map, of } from 'rxjs';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'jhi-ricerca-flussi-rendicontazione-component',
  imports: [
    ReactiveFormsModule,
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
  ],
  templateUrl: './ricerca-flussi-rendicontazione.component.html',
  styleUrl: './ricerca-flussi-rendicontazione.component.scss',
})
export class RicercaFlussiRendicontazioneComponent implements AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  fb: FormBuilder = new FormBuilder();
  reportingFlowService: ReportingFlowService = inject(ReportingFlowService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  dataSource: IReportingFlowSearchResponse = [];
  displayedFlowColumns: string[] = [
    'flowId',
    'insertedTimestamp',
    'revisionOrdinal',
    'pspIntermediaryId',
    'paymentCount',
    'paidAmount',
    'action',
  ];
  displayedIuvColumns: string[] = ['iuv', 'flowId', 'insertedTimestamp', 'revisionOrdinal', 'iur', 'action'];
  isLoadingResults = false;
  page = 0;
  resultsLength = 0;
  pageSize = 20;

  searchForm = this.fb.group({
    flowId: [''],
    arrivalFrom: [''],
    arrivalTo: [''],
    paTransfer: [''], //?
    iuv: [''], //?
    iur: [''], //?
    scope: [''],
    creditorInstitutionId: [''],
  });

  ngAfterViewInit() {
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

    // If sort order or page changes, load a new page of data
    merge(this.sort.sortChange, this.paginator.page)
      .pipe(
        startWith({}),
        switchMap((sortEvent, pageEvent) => {
          this.isLoadingResults = true;
          const formValues = this.searchForm.getRawValue();
          return this.reportingFlowService
            .search({
              flowId: formValues.flowId ?? undefined,
              arrivalFrom: formValues.arrivalFrom ?? undefined,
              arrivalTo: formValues.arrivalTo ?? undefined,
              paTransfer: formValues.paTransfer ?? undefined,
              iuv: formValues.iuv ?? undefined,
              iur: formValues.iur ?? undefined,
              scope: formValues.scope ?? undefined,
              creditorInstitutionId: formValues.creditorInstitutionId ?? undefined,
              page: pageEvent || this.page,
              sort: this.sort?.active && this.sort?.direction ? `${this.sort.active},${this.sort.direction}` : undefined,
            })
            .pipe(catchError(() => of([])));
        }),
        map(data => {
          this.isLoadingResults = false;
          return data || [];
        }),
      )
      .subscribe(data => {
        this.dataSource = Array.isArray(data) ? data : [];
      });
  }

  getResults(page?: PageEvent) {
    this.isLoadingResults = true;
    const formValues = this.searchForm.getRawValue();
    return this.reportingFlowService
      .search({
        flowId: formValues.flowId ?? undefined,
        arrivalFrom: formValues.arrivalFrom ?? undefined,
        arrivalTo: formValues.arrivalTo ?? undefined,
        paTransfer: formValues.paTransfer ?? undefined,
        iuv: formValues.iuv ?? undefined,
        iur: formValues.iur ?? undefined,
        scope: formValues.scope ?? undefined,
        creditorInstitutionId: formValues.creditorInstitutionId ?? undefined,
        page: page?.pageIndex ?? this.page,
        sort: this.sort?.active && this.sort?.direction ? `${this.sort.active},${this.sort.direction}` : undefined,
      })
      .pipe(catchError(() => of([])))
      .subscribe(data => {
        this.dataSource = Array.isArray(data) ? data : [];
      });
  }

  openDetail(el: IReportingFlow) {
    if (el.flowId) {
      void this.router.navigate([el.flowId], { relativeTo: this.route });
    }
  }
}
