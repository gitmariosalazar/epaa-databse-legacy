import { DomainException } from '../../../../shared/domain/exceptions/domain.exception';

export class LegacyCitizenNotFoundException extends DomainException {
  constructor(cedula: string) {
    super(
      `Citizen with CED_IDENT_CIUDADANO '${cedula}' was not found.`,
      'LEGACY_CITIZEN_NOT_FOUND',
      404,
      false,
    );
  }
}

export class LegacyCitizenAlreadyExistsException extends DomainException {
  constructor(cedula: string) {
    super(
      `Citizen with CED_IDENT_CIUDADANO '${cedula}' already exists.`,
      'LEGACY_CITIZEN_ALREADY_EXISTS',
      409,
      false,
    );
  }
}

export class LegacyCitizenHasConnectionsException extends DomainException {
  constructor(cedula: string, connectionsCount: number) {
    super(
      `Cannot delete citizen '${cedula}' because it has ${connectionsCount} linked connection(s) in AP_ACOMETIDAS.`,
      'LEGACY_CITIZEN_HAS_CONNECTIONS',
      409,
      false,
    );
  }
}

export class LegacyConnectionNotFoundException extends DomainException {
  constructor(claveCatastral: string) {
    super(
      `Connection with clave_catastral '${claveCatastral}' was not found.`,
      'LEGACY_CONNECTION_NOT_FOUND',
      404,
      false,
    );
  }
}

export class LegacyConnectionAlreadyExistsException extends DomainException {
  constructor(claveCatastral: string, sector: number, cuenta: number) {
    super(
      `Connection with clave_catastral '${claveCatastral}' or (Sector=${sector}, Cuenta=${cuenta}) already exists.`,
      'LEGACY_CONNECTION_ALREADY_EXISTS',
      409,
      false,
    );
  }
}

export class LegacyConnectionHasDependenciesException extends DomainException {
  constructor(claveCatastral: string) {
    super(
      `Cannot delete connection '${claveCatastral}' because it is referenced by related legacy records.`,
      'LEGACY_CONNECTION_HAS_DEPENDENCIES',
      409,
      false,
    );
  }
}

export class LegacyIncomeDataNotFoundException extends DomainException {
  constructor(codIngreso: number) {
    super(
      `Income record with Cod_Ingreso '${codIngreso}' was not found in Datos_ingreso.`,
      'LEGACY_INCOME_DATA_NOT_FOUND',
      404,
      false,
    );
  }
}

export class LegacyIncomeDataAlreadyExistsException extends DomainException {
  constructor(codIngreso: number) {
    super(
      `Income record with Cod_Ingreso '${codIngreso}' already exists in Datos_ingreso.`,
      'LEGACY_INCOME_DATA_ALREADY_EXISTS',
      409,
      false,
    );
  }
}

export class LegacyIncomeDataHasDependenciesException extends DomainException {
  constructor(codIngreso: number) {
    super(
      `Cannot delete Datos_ingreso '${codIngreso}' because it is referenced by related legacy records.`,
      'LEGACY_INCOME_DATA_HAS_DEPENDENCIES',
      409,
      false,
    );
  }
}
