import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { IFlowRevisionDetailDTO } from '../reporting-flow.model';
import { ReportingFlowService } from '../reporting-flow.service';

import { RicercaFlussiRendicontazioneDetailComponent } from './ricerca-flussi-rendicontazione-detail.component';

describe('RicercaFlussiRendicontazioneDetailComponent', () => {
  let component: RicercaFlussiRendicontazioneDetailComponent;
  let fixture: ComponentFixture<RicercaFlussiRendicontazioneDetailComponent>;
  const flow: IFlowRevisionDetailDTO = { revisionId: 'revision-1', flowId: 'flow-1' };
  const reportingFlowService = {
    getRevisionPayments: jest.fn().mockReturnValue(of([])),
    getAllRevisions: jest.fn().mockReturnValue(of({ flowId: 'flow-1', totalFlowRevisions: 2, revisions: ['revision-1', 'revision-2'] })),
  };
  const router = { navigate: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [RicercaFlussiRendicontazioneDetailComponent],
      providers: [
        { provide: ReportingFlowService, useValue: reportingFlowService },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RicercaFlussiRendicontazioneDetailComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('flow', flow);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads all revisions on initialization', () => {
    expect(reportingFlowService.getAllRevisions).toHaveBeenCalledWith(flow.revisionId);
    expect(component.revisions).toEqual(['revision-1', 'revision-2']);
  });

  it('navigates to the selected revision ID', () => {
    component.switchRevision('revision-2');

    expect(router.navigate).toHaveBeenCalledWith(['/entity/reporting-flow', 'revision-2']);
  });
});
