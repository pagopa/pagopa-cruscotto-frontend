import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ApplicationConfigService {
  private partnersEndpointPrefix = '';
  private paymentsEndpointPrefix = '';
  private ingestorEndpointPrefix = '';

  setEndpointPrefix(endpointPrefix: string): void {
    this.partnersEndpointPrefix = endpointPrefix.replace(/\/+$/, '');
    this.paymentsEndpointPrefix = endpointPrefix.replace(/\/cruscotto\/v1\/?$/, '/cruscotto-sert/v1');
    this.ingestorEndpointPrefix = endpointPrefix.replace(/\/cruscotto\/v1\/?$/, '/cruscotto-ingestor/v1');
  }

  getPartnerEndpoint(api: string) {
    const normalizedApi = api.replace(/^\/+/, '');
    return `${this.partnersEndpointPrefix}/${normalizedApi}`;
  }

  getPaymentsEndpoint(api: string): string {
    const normalizedApi = api.replace(/^\/+/, '');
    return `${this.paymentsEndpointPrefix}/${normalizedApi}`;
  }

  getIngestorEndpoint(api: string): string {
    const normalizedApi = api.replace(/^\/+/, '');
    return `${this.ingestorEndpointPrefix}/${normalizedApi}`;
  }
}
