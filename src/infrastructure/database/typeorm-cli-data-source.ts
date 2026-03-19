import { loadConfig } from '../../config';
import { createDataSource } from './data-source';

const config = loadConfig();
export default createDataSource(config.db);
