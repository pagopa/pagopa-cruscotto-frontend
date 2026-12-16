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
import TranslateDirective from 'app/shared/language/translate.directive';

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
    TranslateDirective,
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
    sort: '',
    resultsLength: 0,
    pageSize: 20,
    dataSource: [],
    displayedColumns: [
      'flowId',
      'insertedTimestamp',
      'revisionNumber',
      'pspDescription',
      'creditorInstitutionId',
      'creditorInstitutionDescription',
      'paymentsCount',
      'paidAmount',
      'action',
    ],
  };
  iurTableState: any = {
    enabled: false,
    isLoadingResults: false,
    page: 0,
    sort: '',
    resultsLength: 0,
    pageSize: 20,
    dataSource: [],
    displayedColumns: [
      'iuv',
      'iur',
      'idsp',
      'amount',
      'paymentOutcomeDate',
      'flowId',
      'insertedTimestamp',
      'creditorInstitutionId',
      'revisionNumber',
      'action',
    ],
    expandedElement: null,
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

  clear(): void {
    this.searchForm.reset();
  }

  search(page?: number, sort?: string): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }

    this.fdrTableState.dataSource = [];
    this.iurTableState.dataSource = [];
    const formValues = this.searchForm.getRawValue();
    const flowId = formValues.flowId?.trim();
    const iuv = formValues.iuv?.trim();
    const iur = formValues.iur?.trim();
    const params = {
      businessDayFrom: formValues.businessDayFrom || undefined,
      businessDayTo: formValues.businessDayTo || undefined,
      creditorInstitutionId: formValues.creditorInstitutionId || undefined,
      page: page ?? 0,
    };
    if (flowId) {
      this.fdrTableState.enabled = true;
      this.iurTableState.enabled = false;
      this.fdrTableState.isLoadingResults = true;
      this.getFlows({
        flowId,
        ...params,
      });
    } else if (iuv || iur) {
      this.fdrTableState.enabled = true;
      this.iurTableState.enabled = true;
      this.fdrTableState.isLoadingResults = true;
      this.iurTableState.isLoadingResults = true;
      this.getFlows({
        iuv: iuv || undefined,
        iur: iur || undefined,
        ...params,
      });
      this.getPayments({
        iuv: iuv || undefined,
        iur: iur || undefined,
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
    this.fdrTableState.dataSource = [];
    this.fdrTableState.isLoadingResults = true;
    this.fdrTableState.sort = event && !(event instanceof PageEvent) ? `${event.active},${event.direction}` : undefined;
    const request = this.getFormValues(0, this.fdrTableState.sort);
    this.getFlows(request);
  }
  sortIurTable(event: Sort) {
    this.iurTableState.dataSource = [];
    this.iurTableState.isLoadingResults = true;
    this.iurTableState.sort = event && !(event instanceof PageEvent) ? `${event.active},${event.direction}` : undefined;
    const request = this.getFormValues(0, this.iurTableState.sort);
    this.getPayments(request);
  }
  changeFdrPage(event: PageEvent) {
    this.fdrTableState.dataSource = [];
    this.fdrTableState.isLoadingResults = true;
    const request = this.getFormValues(event.pageIndex, this.fdrTableState.sort);
    this.getFlows(request);
  }
  changeIurPage(event: PageEvent) {
    this.iurTableState.dataSource = [];
    this.iurTableState.isLoadingResults = true;
    const request = this.getFormValues(event.pageIndex, this.iurTableState.sort);
    this.getPayments(request);
  }

  openDetail(el: IFlowRevisionSummaryDTO | IReportedPaymentRowDTO) {
    if (el.revisionId) {
      void this.router.navigate([el.revisionId], { relativeTo: this.route });
    }
  }

  isExpanded(element: IReportedPaymentRowDTO) {
    return this.iurTableState.expandedElement === element;
  }

  /** Toggles the expanded state of an element. */
  toggle(element: IReportedPaymentRowDTO) {
    this.iurTableState.expandedElement = this.isExpanded(element) ? null : element;
  }

  private getFormValues(page?: number, sort?: string) {
    const formValues = this.searchForm.getRawValue();
    return {
      flowId: formValues.flowId?.trim() || undefined,
      iur: formValues.iur?.trim() || undefined,
      iuv: formValues.iuv?.trim() || undefined,
      businessDayFrom: formValues.businessDayFrom ?? undefined,
      businessDayTo: formValues.businessDayTo ?? undefined,
      creditorInstitutionId: formValues.creditorInstitutionId ?? undefined,
      page: page ?? 0,
      sort: sort ?? undefined,
    };
  }
}
