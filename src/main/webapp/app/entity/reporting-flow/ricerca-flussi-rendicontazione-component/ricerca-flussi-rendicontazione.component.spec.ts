import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RicercaFlussiRendicontazioneComponent } from './ricerca-flussi-rendicontazione.component';

describe('RicercaFlussiRendicontazioneComponent', () => {
  let component: RicercaFlussiRendicontazioneComponent;
  let fixture: ComponentFixture<RicercaFlussiRendicontazioneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RicercaFlussiRendicontazioneComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RicercaFlussiRendicontazioneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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

    component.searchForm.controls.flowId.setValue('');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(false);

    component.searchForm.controls.iur.setValue('   ');
    component.searchForm.controls.iuv.setValue('iuv-1');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(false);

    component.searchForm.controls.iuv.setValue('');
    fixture.detectChanges();
    expect(searchButton.disabled).toBe(true);
  });
});
