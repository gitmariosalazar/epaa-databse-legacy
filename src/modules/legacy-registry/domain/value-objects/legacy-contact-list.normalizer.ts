const CONTACT_OBJECT_KEYS: ReadonlyArray<string> = [
  'numero',
  'correo',
  'email',
  'phone',
  'telefono',
  'celular',
  'number',
  'value',
];

const INVALID_OBJECT_STRING = /^\[object\s+[^\]]+\]$/i;

export type LegacyContactInput =
  | string
  | Readonly<Record<string, unknown>>
  | readonly (string | Readonly<Record<string, unknown>> | null | undefined)[]
  | null
  | undefined;

/**
 * LegacyContactListNormalizer — Pure Domain Normalizer (SRP)
 *
 * Extrae valores reales de contacto (teléfono, celular, email) desde strings,
 * arreglos u objetos JSON (ej. `{ telefono_id, numero }`, `{ correo_electronico_id, correo }`),
 * descarta representaciones corruptas como `[object Object]`, elimina duplicados
 * preservando el orden y concatena múltiples valores con coma (`,`).
 */
export class LegacyContactListNormalizer {
  public static normalize(input: LegacyContactInput): string | null {
    const collected: string[] = [];
    const seen = new Set<string>();

    this.collectInto(input, collected, seen);

    return collected.length > 0 ? collected.join(',') : null;
  }

  private static collectInto(
    value: unknown,
    collected: string[],
    seen: Set<string>,
  ): void {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      for (const item of value) {
        this.collectInto(item, collected, seen);
      }
      return;
    }

    if (typeof value === 'string') {
      for (const part of value.split(',')) {
        const cleaned = part.trim();
        if (!cleaned || INVALID_OBJECT_STRING.test(cleaned)) continue;
        const dedupeKey = cleaned.toLowerCase();
        if (!seen.has(dedupeKey)) {
          seen.add(dedupeKey);
          collected.push(cleaned);
        }
      }
      return;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      const asText = String(value);
      if (!seen.has(asText)) {
        seen.add(asText);
        collected.push(asText);
      }
      return;
    }

    if (typeof value === 'object') {
      const record = value as Record<string, unknown>;
      for (const key of CONTACT_OBJECT_KEYS) {
        if (key in record && record[key] !== undefined && record[key] !== null) {
          this.collectInto(record[key], collected, seen);
          return;
        }
      }
    }
  }
}
