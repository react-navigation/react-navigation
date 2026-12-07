import { Ionicons } from '@react-native-vector-icons/ionicons';
import { BottomAccessory } from '@react-navigation/bottom-tabs';
import { PlatformPressable, Text } from '@react-navigation/elements';
import * as React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import album10 from '../../assets/album-art/10.jpg';

type MiniPlayerContextValue = {
  playing: boolean;
  togglePlayback: () => void;
};

const MiniPlayerContext = React.createContext<MiniPlayerContextValue | null>(
  null
);

export function MiniPlayerAccessory() {
  const [playing, setPlaying] = React.useState(false);

  return (
    <MiniPlayerContext.Provider
      value={{ playing, togglePlayback: () => setPlaying((value) => !value) }}
    >
      <BottomAccessory placement="regular">
        <MiniPlayer />
      </BottomAccessory>
      <BottomAccessory placement="inline">
        <MiniPlayer compact />
      </BottomAccessory>
    </MiniPlayerContext.Provider>
  );
}

function MiniPlayer({ compact }: { compact?: boolean }) {
  const player = React.use(MiniPlayerContext);

  if (player == null) {
    throw new Error(
      'MiniPlayer must be used inside a MiniPlayerContext provider.'
    );
  }

  return (
    <View style={styles.miniPlayer}>
      <View style={styles.miniPlayerCoverContainer}>
        <Image source={album10} style={styles.miniPlayerCover} />
      </View>
      {!compact && (
        <Text numberOfLines={1} style={styles.miniPlayerAlbumTitle}>
          Sgt Pepper's Lonely Hearts Club Band
        </Text>
      )}
      <View style={styles.miniPlayerButtons}>
        {compact && <Ionicons name="play-back" size={32} />}
        <PlatformPressable
          accessibilityRole="button"
          accessibilityLabel={player.playing ? 'Pause album' : 'Play album'}
          onPress={player.togglePlayback}
        >
          <Ionicons name={player.playing ? 'pause' : 'play'} size={32} />
        </PlatformPressable>
        <Ionicons name="play-forward" size={32} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginEnd: 16,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    margin: 12,
  },
  miniPlayer: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  miniPlayerCoverContainer: {
    margin: 5,
  },
  miniPlayerCover: {
    height: '100%',
    aspectRatio: 1,
    borderRadius: '50%',
  },
  miniPlayerAlbumTitle: {
    flexShrink: 1,
    alignSelf: 'center',
    marginStart: 10,
    fontWeight: 'bold',
  },
  miniPlayerButtons: {
    flexDirection: 'row',
    gap: 15,
    justifyContent: 'center',
    marginHorizontal: 15,
  },
});
