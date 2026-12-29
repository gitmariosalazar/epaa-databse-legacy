import { LegacyCitizen } from '../../domain/entities/legacy-citizen.entity';
import type { PaginatedResult } from '../../domain/contracts/legacy-citizen.repository.interface';
import type {
  LegacyCitizenResponse,
  PaginatedLegacyCitizensResponse,
} from '../dtos/response/legacy-citizen.response';

export class LegacyCitizenMapper {
  public static toResponse(entity: LegacyCitizen): LegacyCitizenResponse {
    return {
      cedula: entity.cedula,
      apellidos: entity.apellidos,
      nombres: entity.nombres,
      canton: entity.canton,
      ciudadDomicilio: entity.ciudadDomicilio,
      direccionDomicilio: entity.direccionDomicilio,
      telefono: entity.telefono,
      celular: entity.celular,
      email: entity.email,
      fechaNacimiento: entity.fechaNacimiento,
      estadoCivil: entity.estadoCivil,
      pais: entity.pais,
      vecino: entity.vecino,
      borrarTipoIdentificacion: entity.borrarTipoIdentificacion,
      borrarUsuario: entity.borrarUsuario,
      bloqueado: entity.bloqueado,
      sexo: entity.sexo,
      conyuge: entity.conyuge,
      fallecido: entity.fallecido,
      numeroCargasFamiliares: entity.numeroCargasFamiliares,
      profesion: entity.profesion,
      celular2: entity.celular2,
      tipoIdentificacion: entity.tipoIdentificacion,
    };
  }

  public static toPaginatedResponse(
    result: PaginatedResult<LegacyCitizen>,
  ): PaginatedLegacyCitizensResponse {
    return {
      items: result.items.map((item) => LegacyCitizenMapper.toResponse(item)),
      total: result.total,
      limit: result.limit,
      offset: result.offset,
    };
  }
}
