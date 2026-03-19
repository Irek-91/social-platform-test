import { authPaths } from './auth.paths';
import { postsPaths } from './posts.paths';
import { systemPaths } from './system.paths';

export const paths = {
  ...authPaths,
  ...postsPaths,
  ...systemPaths
};
