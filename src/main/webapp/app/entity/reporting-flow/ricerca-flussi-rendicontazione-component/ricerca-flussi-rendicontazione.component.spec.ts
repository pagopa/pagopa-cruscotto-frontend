import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { RicercaFlussiRendicontazioneComponent } from './ricerca-flussi-rendicontazione.component';

describe('RicercaFlussiRendicontazioneComponent', () => {
  let component: RicercaFlussiRendicontazioneComponent;
  let fixture: ComponentFixture<RicercaFlussiRendicontazioneComponent>;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RicercaFlussiRendicontazioneComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RicercaFlussiRendicontazioneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only allow searching with exactly one search identifier', () => {
    const searchButton: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');

    expect(searchButton.disabled).toBe(true);

    component.searchForm.controls.flowId.setValue('flow-1');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(false);

    component.searchForm.controls.iur.setValue('iur-1');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(true);
    expect(component.searchForm.hasError('exactlyOneSearchIdentifier')).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();

    component.searchForm.controls.flowId.setValue('');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();

    component.searchForm.controls.iur.setValue('   ');
    component.searchForm.controls.iuv.setValue('iuv-1');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(false);

    component.searchForm.controls.iuv.setValue('');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(true);
  });

  it('exports payments for a flow revision as a CSV file', () => {
    const blob = new Blob(['iuv,iur']);
    jest.spyOn(component.reportingFlowService, 'exportRevisionPayments').mockReturnValue(of(blob));
    const createObjectURLSpy = jest.fn().mockReturnValue('blob:export');
    URL.createObjectURL = createObjectURLSpy;
    URL.revokeObjectURL = jest.fn();
    const clickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('reporting-flow-revision-1.csv');
    });

    component.exportRevisionPayments({ revisionId: 'revision-1' });

    expect(component.reportingFlowService.exportRevisionPayments).toHaveBeenCalledWith('revision-1');
    expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
    expect(clickSpy).toHaveBeenCalled();
    expect(document.querySelector('a[download="reporting-flow-revision-1.csv"]')).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:export');
  });
});
