import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReportingFlowService } from '../reporting-flow.service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { IReportingFlow, IReportingFlowOccurrenceSearchResponse, IReportingFlowSearchResponse } from '../reporting-flow.model';
import { catchError, Observable, of } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';

const exactlyOneSearchIdentifierValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const searchIdentifiers = ['flowId', 'iur', 'iuv'].filter(identifier => `${control.get(identifier)?.value ?? ''}`.trim().length > 0);
  return searchIdentifiers.length === 1 ? null : { exactlyOneSearchIdentifier: true };
};

@Component({
  selector: 'jhi-ricerca-flussi-rendicontazione-component',
  imports: [
    NgTemplateOutlet,
    RouterLink,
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
  searchForm = this.fb.group(
    {
      flowId: [''],
      businessDayFrom: [''],
      businessDayTo: [''],
      paTransfer: [''], //?
      iuv: [''], //?
      iur: [''], //?
      scope: [''],
      creditorInstitutionId: [''],
    },
    { validators: [exactlyOneSearchIdentifierValidator] },
  );

  search(page?: number, sort?: string) {
    this.fdrTableState.isLoadingResults = true;
    this.iurTableState.isLoadingResults = true;
    const formValues = this.searchForm.getRawValue();
    const params = {
      businessDayFrom: formValues.businessDayFrom || undefined,
      businessDayTo: formValues.businessDayTo || undefined,
      paTransfer: formValues.paTransfer || undefined,
      page: page ?? 0,
      sort: sort || undefined,
    };
    let request$: Observable<IReportingFlowSearchResponse | IReportingFlowOccurrenceSearchResponse> | undefined;
    if (formValues.flowId) {
      request$ = this.reportingFlowService.searchFlows({
        flowId: formValues.flowId,
        ...params,
      });
    } else if (formValues.iuv) {
      request$ = this.reportingFlowService.searchOccurrencesByIuv({
        iuv: formValues.iuv,
        ...params,
      });
    } else if (formValues.iur) {
      request$ = this.reportingFlowService.searchOccurrencesByIur({ iur: formValues.iur, ...params });
    }
    if (request$) {
      request$.pipe(catchError(() => of([]))).subscribe(data => {
        this.fdrTableState.isLoadingResults = false;
        this.iurTableState.isLoadingResults = false;
        if (Array.isArray(data) && data.length > 0) {
          if ('flowId' in data[0]) {
            this.fdrTableState.enabled = true;
            this.fdrTableState.dataSource = data as IReportingFlowSearchResponse;
            this.fdrTableState.resultsLength = data.length; //TODO x-total-count
          } else if ('occurrenceId' in data[0]) {
            this.iurTableState.enabled = true;
            this.iurTableState.dataSource = data as IReportingFlowOccurrenceSearchResponse;
            this.iurTableState.resultsLength = data.length; //TODO x-total-count
          }
        } else {
          this.fdrTableState.enabled = false;
          this.iurTableState.enabled = false;
          this.fdrTableState.dataSource = [];
          this.iurTableState.dataSource = [];
          this.fdrTableState.resultsLength = 0;
          this.iurTableState.resultsLength = 0;
        }
      });
    }
  }

  sortFdrTable(event: Sort) {
    const sort = event && !(event instanceof PageEvent) ? `${event.active},${event.direction}` : undefined;
    this.search(undefined, sort);
  }
  sortIurTable(event: Sort) {
    const sort = event && !(event instanceof PageEvent) ? `${event.active},${event.direction}` : undefined;
    this.search(undefined, sort);
  }
  changeFdrPage(event: PageEvent) {
    this.search(event.pageIndex);
  }
  changeIurPage(event: PageEvent) {
    this.search(event.pageIndex);
  }

  openDetail(el: IReportingFlow) {
    if (el.revisionId) {
      void this.router.navigate([el.revisionId], { relativeTo: this.route });
    }
  }
}
