import type { ServiceContainer } from './serviceContracts';

export class ApplicationContainer<TConfig> {
  public constructor(public readonly services: ServiceContainer<TConfig>) {}
}
