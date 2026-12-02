import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, map, of } from 'rxjs';
import SharedModule from '../../shared/shared.module';
import packageJson from '../../../../../../package.json';
import { ProfileService } from '../profiles/profile.service';
import { InfoResponse } from '../profiles/profile-info.model';
import { ApplicationConfigService } from 'app/core/config/application-config.service';

@Component({
  standalone: true,
  selector: 'jhi-footer',
  styleUrls: ['./footer.component.scss'],
  templateUrl: './footer.component.html',
  imports: [SharedModule],
})
export default class FooterComponent {
  public feVersion: string = packageJson.version;
  public beVersion: string | null = null;
  public sertVersion: string = 'undefined';
  public ingestorVersion: string = 'undefined';

  private readonly applicationConfigService = inject(ApplicationConfigService);
  private readonly http = inject(HttpClient);

  constructor() {
    const beVersion$ = this.http.get<InfoResponse>(this.applicationConfigService.getPartnerEndpoint('management/info')).pipe(
      map(response => response.build?.version ?? 'undefined'),
      catchError(() => of('undefined')),
    );

    const sertVersion$ = this.http.get<InfoResponse>(this.applicationConfigService.getPaymentsEndpoint('management/info')).pipe(
      map(response => response.build?.version ?? 'undefined'),
      catchError(() => of('undefined')),
    );

    const ingestorVersion$ = this.http.get<InfoResponse>(this.applicationConfigService.getIngestorEndpoint('management/info')).pipe(
      map(response => response.build?.version ?? 'undefined'),
      catchError(() => of('undefined')),
    );

    forkJoin({ beVersion: beVersion$, sertVersion: sertVersion$, ingestorVersion: ingestorVersion$ }).subscribe(
      ({ beVersion, sertVersion, ingestorVersion }) => {
        this.beVersion = beVersion;
        this.sertVersion = sertVersion;
        this.ingestorVersion = ingestorVersion;
      },
    );
  }
}
