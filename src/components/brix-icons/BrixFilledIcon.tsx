import { StyleSheet, Text, type TextProps } from 'react-native';

export const BRIX_FILLED_GLYPHS = {
  'analytics-pie': '\ue800',
  'apple-music': '\ue801',
  'apple-podcast': '\ue802',
  'apple': '\ue803',
  'behance': '\ue805',
  'bell': '\ue806',
  'bin': '\ue807',
  'bookmark': '\ue808',
  'camera': '\ue80b',
  'caution': '\ue80c',
  'chat': '\ue80d',
  'check-circle': '\ue80e',
  'clock': '\ue80f',
  'coin': '\ue810',
  'cog': '\ue811',
  'credit-card': '\ue812',
  'database': '\ue813',
  'design-tools': '\ue814',
  'desktop': '\ue815',
  'discord': '\ue816',
  'dollar': '\ue817',
  'dribbble': '\ue818',
  'earth': '\ue819',
  'email': '\ue81a',
  'eye': '\ue81b',
  'facebook': '\ue81c',
  'fax': '\ue81d',
  'flag': '\ue81f',
  'folder': '\ue820',
  'github': '\ue821',
  'google': '\ue822',
  'google-play': '\ue823',
  'google-podcast': '\ue824',
  'graph-ascend': '\ue825',
  'graph-descend': '\ue826',
  'graph': '\ue827',
  'heart': '\ue828',
  'home': '\ue829',
  'icons-row': '\ue82a',
  'info': '\ue82b',
  'laptop': '\ue82d',
  'lightning': '\ue82e',
  'line': '\ue82f',
  'link': '\ue830',
  'linkedin': '\ue831',
  'mark': '\ue832',
  'medium': '\ue833',
  'megaphone': '\ue834',
  'messenger': '\ue835',
  'mobile': '\ue836',
  'password': '\ue837',
  'pen': '\ue838',
  'pencil-writing': '\ue839',
  'pencil': '\ue83a',
  'phone': '\ue83b',
  'pinterest': '\ue83c',
  'play-1': '\ue83d',
  'play': '\ue83e',
  'product-hunt': '\ue83f',
  'reddit': '\ue840',
  'send': '\ue841',
  'settings': '\ue842',
  'share': '\ue843',
  'skype': '\ue844',
  'snapchat': '\ue845',
  'soundcloud': '\ue846',
  'spotify': '\ue847',
  'star': '\ue848',
  'support': '\ue849',
  'sync': '\ue84a',
  'tag': '\ue84b',
  'telegram': '\ue84c',
  'tiktok': '\ue84d',
  'tools': '\ue84e',
  'tumblr': '\ue84f',
  'twitch': '\ue850',
  'twitter': '\ue851',
  'user': '\ue852',
  'video-camera': '\ue853',
  'vk': '\ue854',
  'wallet': '\ue855',
  'wechat': '\ue856',
  'wifi': '\ue858',
  'yelp': '\ue859',
  'youtube': '\ue85a',
  'badge': '\ue85d',
  'briefcase': '\ue85e',
  'filter': '\ue85f',
  'whatsapp': '\ue860',
  'instagram': '\ue861',
  'calendar': '\ue862',
} as const;

export type BrixFilledIconName = keyof typeof BRIX_FILLED_GLYPHS;

type Props = TextProps & {
  name: BrixFilledIconName;
  size?: number;
  color?: string;
};

export function BrixFilledIcon({
  name,
  size = 24,
  color = '#000',
  style,
  ...props
}: Props) {
  return (
    <Text style={[styles.font, { fontSize: size, color }, style]} {...props}>
      {BRIX_FILLED_GLYPHS[name]}
    </Text>
  );
}

const styles = StyleSheet.create({
  font: { fontFamily: 'filled-icon-font' },
});
