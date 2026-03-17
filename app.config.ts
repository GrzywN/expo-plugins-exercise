import 'tsx/cjs';

import { ExpoConfig, ConfigContext } from 'expo/config';
import withIconFont from './plugins/withIconFont';

export default ({ config }: ConfigContext): ExpoConfig => {
  return withIconFont(config as ExpoConfig, {
    fonts: [
      './assets/fonts/brix/filled-icon-font.ttf',
      './assets/fonts/brix/line-rounded-icon-font.ttf',
      './assets/fonts/brix/line-square-icon-font.ttf',
    ],
  });
};
