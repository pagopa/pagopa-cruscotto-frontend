import { Component, inject, signal } from '@angular/core';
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
import { catchError, Observable, of } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'jhi-ricerca-flussi-rendicontazione-component',
  imports: [
    NgTemplateOutlet,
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
export class RicercaFlussiRendicontazioneComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  reportingFlowService: ReportingFlowService = inject(ReportingFlowService);
  dataSource: IReportingFlowSearchResponse = [];
  fdrTableState: any = {
    enabled: false,
    isLoadingResults: false,
    page: 0,
    resultsLength: 0,
    pageSize: 20,
    dataSource: [],
    displayedColumns: ['flowId', 'insertedTimestamp', 'revisionOrdinal', 'pspIntermediaryId', 'paymentCount', 'paidAmount', 'action'],
  };
  iurTableState: any = {
    enabled: false,
    isLoadingResults: false,
    page: 0,
    resultsLength: 0,
    pageSize: 20,
    dataSource: [],
    displayedColumns: ['iuv', 'flowId', 'insertedTimestamp', 'revisionOrdinal', 'iur', 'action'],
  };
  fb: FormBuilder = new FormBuilder();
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

  // ngAfterViewInit() {
  //   // If the user changes the sort order, reset back to the first page.
  //   this.sort.sortChange.subscribe(() => (this.paginator.pageIndex = 0));

  //   // If sort order or page changes, load a new page of data
  //   merge(this.sort.sortChange, this.paginator.page)
  //     .pipe(
  //       switchMap((sortEvent, pageEvent) => {
  //         this.isLoadingResults = true;
  //         return )
  //           .pipe(catchError(() => of([])));
  //       })
  //     )
  //     .subscribe(data => {
  //       this.isLoadingResults = false;
  //       this.dataSource = Array.isArray(data) ? data : [];
  //     });
  // }

  getResults(event?: PageEvent | Sort, table?: 'fdr' | 'iur') {
    this.fdrTableState.isLoadingResults = true;
    this.iurTableState.isLoadingResults = true;
    if (!event && !table) {
      this.reportingFlowService
        .search(this.buildPageRequest(0))
        .pipe(catchError(() => of([])))
        .subscribe(data => {
          this.fdrTableState.enabled = true;
          this.fdrTableState.isLoadingResults = false;
          this.fdrTableState.dataSource = Array.isArray(data) ? data : [];
          this.fdrTableState.resultsLength = Array.isArray(data) ? data.length : 0; //TODO x-total-count
        });
    }
    if (table === 'fdr') {
      const page = event && event instanceof PageEvent ? event.pageIndex : this.fdrTableState.page;
      const sort = event && !(event instanceof PageEvent) ? `${event.active},${event.direction}` : undefined;
      this.reportingFlowService
        .search(this.buildPageRequest(page, sort))
        .pipe(catchError(() => of([])))
        .subscribe(data => {
          this.fdrTableState.isLoadingResults = false;
          this.fdrTableState.dataSource = Array.isArray(data) ? data : [];
          this.fdrTableState.resultsLength = Array.isArray(data) ? data.length : 0; //TODO x-total-count
        });
    } else if (table === 'iur') {
      // this.iurTableState.page = event.pageIndex;
    }
  }

  openDetail(el: IReportingFlow) {
    if (el.flowId) {
      void this.router.navigate([el.flowId], { relativeTo: this.route });
    }
  }

  private buildPageRequest(page: number, sort?: string) {
    const formValues = this.searchForm.getRawValue();
    return {
      flowId: formValues.flowId ?? undefined,
      arrivalFrom: formValues.arrivalFrom ?? undefined,
      arrivalTo: formValues.arrivalTo ?? undefined,
      paTransfer: formValues.paTransfer ?? undefined,
      iuv: formValues.iuv ?? undefined,
      iur: formValues.iur ?? undefined,
      scope: formValues.scope ?? undefined,
      creditorInstitutionId: formValues.creditorInstitutionId ?? undefined,
      page: page,
      sort: sort || undefined,
    };
  }
}
