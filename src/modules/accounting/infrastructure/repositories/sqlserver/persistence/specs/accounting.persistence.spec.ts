import { DatabaseAbstract } from '../../../../../../../shared/connections/database/abstract/abstract.database';
import { Queries } from '../queries/query';
import { SQLServer2000AccountingPersistence } from '../sql-server-2000.accounting.persistence';
import { SQLServerAccountingPersistence } from '../sql-server.accounting.persistence';

describe('AccountingPersistence.verifyReadingExists', () => {
  let mockDb: jest.Mocked<DatabaseAbstract>;

  beforeEach(() => {
    mockDb = {
      connect: jest.fn(),
      query: jest.fn(),
      execute: jest.fn(),
      transaction: jest.fn(),
      getClient: jest.fn(),
      close: jest.fn(),
    } as unknown as jest.Mocked<DatabaseAbstract>;
  });

  describe('Queries.verifyReadingExists', () => {
    it('queries Datos_ingreso and AP_ACOMETIDAS without referencing invalid AP_LECTURAS.card_id', () => {
      const sql = Queries.verifyReadingExists('14-293');

      expect(sql).toContain('FROM Datos_ingreso di WITH (NOLOCK)');
      expect(sql).toContain('INNER JOIN AP_ACOMETIDAS a WITH (NOLOCK)');
      expect(sql).toContain('di.CodCliente_Ingreso = @searchParam');
      expect(sql).toContain('di.ClaveCatastral = @searchParam');
      expect(sql).toContain("SET @searchParam = '14-293';");
      expect(sql).not.toContain('AP_LECTURAS');
      expect(sql).not.toContain('card_id');
    });

    it('escapes single quotes in searchValue', () => {
      const sql = Queries.verifyReadingExists(" 14-'293 ");

      expect(sql).toContain("SET @searchParam = '14-''293';");
    });
  });

  describe.each([
    [
      'SQLServer2000AccountingPersistence',
      (db: DatabaseAbstract) => new SQLServer2000AccountingPersistence(db),
    ],
    [
      'SQLServerAccountingPersistence',
      (db: DatabaseAbstract) => new SQLServerAccountingPersistence(db),
    ],
  ])('%s (LSP contract)', (_name, factory) => {
    it('returns true when hasConnection is 1 (numeric or string)', async () => {
      const repo = factory(mockDb);

      mockDb.query.mockResolvedValueOnce([{ hasConnection: 1 }]);
      await expect(repo.verifyReadingExists('14-293')).resolves.toBe(true);

      mockDb.query.mockResolvedValueOnce([{ hasConnection: '1' }]);
      await expect(repo.verifyReadingExists('1001234567')).resolves.toBe(true);
    });

    it('returns false when hasConnection is 0 or empty result', async () => {
      const repo = factory(mockDb);

      mockDb.query.mockResolvedValueOnce([{ hasConnection: 0 }]);
      await expect(repo.verifyReadingExists('14-293')).resolves.toBe(false);

      mockDb.query.mockResolvedValueOnce([]);
      await expect(repo.verifyReadingExists('14-293')).resolves.toBe(false);
    });

    it('returns false without querying the database when searchValue is blank', async () => {
      const repo = factory(mockDb);

      await expect(repo.verifyReadingExists('   ')).resolves.toBe(false);
      expect(mockDb.query).not.toHaveBeenCalled();
    });

    it('propagates database errors instead of silently returning false', async () => {
      const repo = factory(mockDb);
      const dbError = new Error('Database failure');
      mockDb.query.mockRejectedValueOnce(dbError);

      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});
      await expect(repo.verifyReadingExists('14-293')).rejects.toThrow(
        'Database failure',
      );
      errorSpy.mockRestore();
    });
  });
});
