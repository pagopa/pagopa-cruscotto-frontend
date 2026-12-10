import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReportingFlowService } from '../reporting-flow.service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule } from '@ngx-translate/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { TOTAL_COUNT_RESPONSE_HEADER } from 'app/config/pagination.constants';
import { IFlowRevisionSummaryDTO, IReportedPaymentRowDTO, ISearchFlowsRequest, ISearchPaymentsRequest } from '../reporting-flow.model';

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
    CurrencyPipe,
  ],
  templateUrl: './ricerca-flussi-rendicontazione.component.html',
  styleUrl: './ricerca-flussi-rendicontazione.component.scss',
})
export class RicercaFlussiRendicontazioneComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  reportingFlowService: ReportingFlowService = inject(ReportingFlowService);
  fdrTableState: any = {
    enabled: false,
    isLoadingResults: false,
    page: 0,
    resultsLength: 0,
    pageSize: 20,
    dataSource: [],
    displayedColumns: ['flowId', 'insertedTimestamp', 'revisionNumber', 'pspIntermediaryId', 'paymentsCount', 'paidAmount', 'action'],
  };
  iurTableState: any = {
    enabled: false,
    isLoadingResults: false,
    page: 0,
    resultsLength: 0,
    pageSize: 20,
    dataSource: [],
    displayedColumns: ['iuv', 'creditorInstitutionId', 'amount', 'flowId', 'insertedTimestamp', 'iur', 'action'],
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
    this.fdrTableState.dataSource = [];
    this.iurTableState.dataSource = [];
    const formValues = this.searchForm.getRawValue();
    const params = {
      businessDayFrom: formValues.businessDayFrom || undefined,
      businessDayTo: formValues.businessDayTo || undefined,
      creditorInstitutionId: formValues.creditorInstitutionId || undefined,
      page: page ?? 0,
    };
    if (formValues.flowId) {
      this.fdrTableState.enabled = true;
      this.iurTableState.enabled = false;
      this.fdrTableState.isLoadingResults = true;
      this.getFlows({
        flowId: formValues.flowId,
        ...params,
      });
    } else if (formValues.iuv || formValues.iur) {
      this.fdrTableState.enabled = true;
      this.iurTableState.enabled = true;
      this.fdrTableState.isLoadingResults = true;
      this.iurTableState.isLoadingResults = true;
      this.getFlows({
        iuv: formValues.iuv || undefined,
        iur: formValues.iur || undefined,
        ...params,
      });
      this.getPayments({
        iuv: formValues.iuv || undefined,
        iur: formValues.iur || undefined,
        ...params,
      });
    }
  }

  getFlows(request: ISearchFlowsRequest) {
    this.reportingFlowService.searchFlows(request).subscribe({
      next: response => {
        this.fdrTableState.dataSource = response.body ?? [];
        this.fdrTableState.resultsLength = Number(response.headers.get(TOTAL_COUNT_RESPONSE_HEADER)) || 0;
        this.fdrTableState.isLoadingResults = false;
      },
      error: e => console.error(e),
      complete: () => console.info('complete'),
    });
  }

  getPayments(request: ISearchPaymentsRequest) {
    this.reportingFlowService.searchPayments(request).subscribe({
      next: response => {
        this.iurTableState.dataSource = response.body ?? [];
        this.iurTableState.resultsLength = Number(response.headers.get(TOTAL_COUNT_RESPONSE_HEADER)) || 0;
        this.iurTableState.isLoadingResults = false;
      },
      error: e => console.error(e),
      complete: () => console.info('complete'),
    });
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
    this.getFlows({
      flowId: this.searchForm.get('flowId')?.value || undefined,
      iuv: this.searchForm.get('iuv')?.value || undefined,
      iur: this.searchForm.get('iur')?.value || undefined,
      businessDayFrom: this.searchForm.get('businessDayFrom')?.value || undefined,
      businessDayTo: this.searchForm.get('businessDayTo')?.value || undefined,
      creditorInstitutionId: this.searchForm.get('creditorInstitutionId')?.value || undefined,
      page: event.pageIndex,
    });
  }
  changeIurPage(event: PageEvent) {
    this.getPayments({
      iuv: this.searchForm.get('iuv')?.value || undefined,
      iur: this.searchForm.get('iur')?.value || undefined,
      businessDayFrom: this.searchForm.get('businessDayFrom')?.value || undefined,
      businessDayTo: this.searchForm.get('businessDayTo')?.value || undefined,
      creditorInstitutionId: this.searchForm.get('creditorInstitutionId')?.value || undefined,
      page: event.pageIndex,
    });
  }

  openDetail(el: IFlowRevisionSummaryDTO | IReportedPaymentRowDTO) {
    if (el.revisionId) {
      void this.router.navigate([el.revisionId], { relativeTo: this.route });
    }
  }
}
