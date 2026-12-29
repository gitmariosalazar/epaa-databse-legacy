import { LegacyConnection } from '../../domain/entities/legacy-connection.entity';
import type { PaginatedResult } from '../../domain/contracts/legacy-citizen.repository.interface';
import type {
  LegacyConnectionResponse,
  PaginatedLegacyConnectionsResponse,
} from '../dtos/response/legacy-connection.response';

export class LegacyConnectionMapper {
  public static toResponse(entity: LegacyConnection): LegacyConnectionResponse {
    return {
      cedulaCiudadano: entity.cedulaCiudadano,
      sector: entity.sector,
      cuenta: entity.cuenta,
      numeroDeMedidor: entity.numeroDeMedidor,
      direccion: entity.direccion,
      tarifa: entity.tarifa,
      comentario: entity.comentario,
      secuencia: entity.secuencia,
      numeroDeContrato: entity.numeroDeContrato,
      alcantarillado: entity.alcantarillado,
      estado: entity.estado,
      codCatastralPredio: entity.codCatastralPredio,
      terceraEdad: entity.terceraEdad,
      fechaCreacion: entity.fechaCreacion,
      cedulaArrendatario: entity.cedulaArrendatario,
      codBarras: entity.codBarras,
      latitud: entity.latitud,
      longitud: entity.longitud,
      numPersonas: entity.numPersonas,
      zona: entity.zona,
      usuarioCreacion: entity.usuarioCreacion,
      discapacidad: entity.discapacidad,
      estado2: entity.estado2,
      comentario3: entity.comentario3,
      fallecido: entity.fallecido,
      fechaFallecido: entity.fechaFallecido,
      porcTerceraEdad: entity.porcTerceraEdad,
      porcDiscapacidad: entity.porcDiscapacidad,
      tipoIdentificacion: entity.tipoIdentificacion,
      observacionOficina: entity.observacionOficina,
      celular: entity.celular,
      operadora: entity.operadora,
      detalleAcometida: entity.detalleAcometida,
      claveCatastral: entity.claveCatastral,
      usuarioActualizacion: entity.usuarioActualizacion,
      codigoPredioActual: entity.codigoPredioActual,
    };
  }

  public static toResponseList(
    entities: readonly LegacyConnection[],
  ): LegacyConnectionResponse[] {
    return entities.map((entity) => LegacyConnectionMapper.toResponse(entity));
  }

  public static toPaginatedResponse(
    result: PaginatedResult<LegacyConnection>,
  ): PaginatedLegacyConnectionsResponse {
    return {
      items: LegacyConnectionMapper.toResponseList(result.items),
      total: result.total,
      limit: result.limit,
      offset: result.offset,
    };
  }
}
