import { closeDatabase } from '../database/init.js';

afterAll(() => {
  closeDatabase();
});
