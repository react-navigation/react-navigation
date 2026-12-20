import { useScrollToTop } from '@react-navigation/native';
import * as React from 'react';
import {
  Image,
  Platform,
  ScrollView,
  type ScrollViewProps,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

/* eslint-disable import-x/no-commonjs */
const COVERS = [
  require('../../assets/album-art/01.jpg'),
  require('../../assets/album-art/02.jpg'),
  require('../../assets/album-art/03.jpg'),
  require('../../assets/album-art/04.jpg'),
  require('../../assets/album-art/05.jpg'),
  require('../../assets/album-art/06.jpg'),
  require('../../assets/album-art/07.jpg'),
  require('../../assets/album-art/08.jpg'),
  require('../../assets/album-art/09.jpg'),
  require('../../assets/album-art/10.jpg'),
  require('../../assets/album-art/11.jpg'),
  require('../../assets/album-art/12.jpg'),
  require('../../assets/album-art/13.jpg'),
  require('../../assets/album-art/14.jpg'),
  require('../../assets/album-art/15.jpg'),
  require('../../assets/album-art/16.jpg'),
  require('../../assets/album-art/17.jpg'),
  require('../../assets/album-art/18.jpg'),
  require('../../assets/album-art/19.jpg'),
  require('../../assets/album-art/20.jpg'),
  require('../../assets/album-art/21.jpg'),
  require('../../assets/album-art/22.jpg'),
  require('../../assets/album-art/23.jpg'),
  require('../../assets/album-art/24.jpg'),
];
/* eslint-enable import-x/no-commonjs */

export function Albums(props: Partial<ScrollViewProps>) {
  const dimensions = useWindowDimensions();

  // The grid can be narrower than the window in a split view or when the
  // scroll view has `contentInsetAdjustmentBehavior="automatic"` and its
  // content gets safe area padding on iOS (for example, in landscape).
  const [width, setWidth] = React.useState(dimensions.width);

  const ref = React.useRef<React.ComponentRef<typeof ScrollView>>(null);

  useScrollToTop(ref);

  const itemSize = width / Math.max(1, Math.floor(width / 150));

  return (
    <ScrollView ref={ref} {...props}>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={styles.content}
      >
        {Array.from({ length: 5 }, () => COVERS)
          .flat()
          .map((source, i) => (
            <View
              // eslint-disable-next-line @eslint-react/no-array-index-key
              key={i}
              testID={`album-${i}`}
              style={[
                styles.item,
                Platform.OS !== 'web' && {
                  height: itemSize,
                  width: itemSize,
                },
              ]}
            >
              <Image source={source} resizeMode="cover" style={styles.photo} />
            </View>
          ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ...Platform.select({
    web: {
      content: {
        // FIXME: React Native's types for `display` don't include `grid`.
        display: 'grid' as any,
        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
      },
      item: {
        width: '100%',
      },
      photo: {
        flex: 1,
        paddingTop: '100%',
        height: 'auto',
        width: 'auto',
      },
    },
    default: {
      content: {
        flexDirection: 'row',
        flexWrap: 'wrap',
      },
      item: {},
      photo: {
        height: '100%',
        width: '100%',
      },
    },
  }),
});
