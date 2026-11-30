import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, map, of } from 'rxjs';
import SharedModule from '../../shared/shared.module';
import packageJson from '../../../../../../package.json';
import { ProfileService } from '../profiles/profile.service';
import { InfoResponse } from '../profiles/profile-info.model';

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
  private readonly defaultApimRoot = 'https://api.dev.platform.pagopa.it/smo';

  private readonly http = inject(HttpClient);

  constructor() {
    const beInfoUrl = this.buildServiceInfoUrl('cruscotto');
    const sertInfoUrl = this.buildServiceInfoUrl('cruscotto-sert');
    const ingestorInfoUrl = this.buildServiceInfoUrl('cruscotto-ingestor');

    const beVersion$ = this.http.get<InfoResponse>(beInfoUrl).pipe(
      map(response => response.build?.version ?? 'undefined'),
      catchError(() => of('undefined')),
    );

    const sertVersion$ = this.http.get<InfoResponse>(sertInfoUrl).pipe(
      map(response => response.build?.version ?? 'undefined'),
      catchError(() => of('undefined')),
    );

    const ingestorVersion$ = this.http.get<InfoResponse>(ingestorInfoUrl).pipe(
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

  private buildServiceInfoUrl(serviceName: 'cruscotto' | 'cruscotto-sert' | 'cruscotto-ingestor'): string {
    const serviceBaseUrl = SERVER_API_URL
      ? SERVER_API_URL.replace(/\/cruscotto\/v1\/?$/, `/${serviceName}/v1`).replace(/\/$/, '')
      : `${this.defaultApimRoot}/${serviceName}/v1`;
    return `${serviceBaseUrl}/management/info`;
  }
}
