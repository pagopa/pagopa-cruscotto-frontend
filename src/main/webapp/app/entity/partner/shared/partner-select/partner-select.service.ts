import { inject, Injectable } from '@angular/core';
import { IPartner, IPartnerIdentification } from '../../partner.model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { map, Observable, Subject } from 'rxjs';
import { createRequestOption } from 'app/core/request/request-util';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
type EntityArrayResponseType = HttpResponse<IPartnerIdentification[]>;
@Injectable({ providedIn: 'root' })
export class PartnerSelectService {
  private readonly http = inject(HttpClient);
  private readonly applicationConfigService = inject(ApplicationConfigService);
  private readonly resourceUrl = this.applicationConfigService.getPartnerEndpoint('api/partners');
  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<IPartnerIdentification[]>(this.resourceUrl, { params: options, observe: 'response' }).pipe(
      map(res =>
        res.clone({
          body: res.body ? (res.body as IPartnerIdentification[]) : null,
        }),
      ),
    );
  }
  private subject = new Subject<{ partnerId: string | null; reset: boolean; change: boolean }>();

  sendPartnerId(arg1: string | null, arg2: boolean, arg3: boolean): void {
    this.subject.next({ partnerId: arg1, reset: arg2, change: arg3 });
  }

  getPartnerId(): Observable<{ partnerId: string | null; reset: boolean; change: boolean }> {
    return this.subject.asObservable();
  }
}
