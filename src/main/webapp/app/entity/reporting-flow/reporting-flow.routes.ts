import { Routes } from '@angular/router';
import { Authority } from 'app/config/authority.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';
import { RicercaFlussiRendicontazioneComponent } from './ricerca-flussi-rendicontazione-component/ricerca-flussi-rendicontazione.component';
import {
  flowResolver,
  RicercaFlussiRendicontazioneDetailComponent,
} from './ricerca-flussi-rendicontazione-detail/ricerca-flussi-rendicontazione-detail.component';

const reportingFlowRoutes: Routes = [
  {
    path: '',
    component: RicercaFlussiRendicontazioneComponent,
    data: {
      authorities: [Authority.FDR_RESOURCE],
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id',
    component: RicercaFlussiRendicontazioneDetailComponent,
    data: {
      authorities: [Authority.FDR_RESOURCE],
    },
    resolve: {
      flow: flowResolver,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default reportingFlowRoutes;
