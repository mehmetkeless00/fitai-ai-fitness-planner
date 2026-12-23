import { useEffect, useState } from 'react';
import { View, Image, Pressable, AccessibilityInfo } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';

export default function ExerciseVideo({ video, name, labels, onError }) {
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const player = useVideoPlayer(video.source, (p) => {
    p.loop = true;
    p.muted = true;
    // Without this, opening an exercise can stop the music the user trains to.
    p.audioMixingMode = 'mixWithOthers';
  });

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduced) => {
        if (mounted) setPlaying(!reduced);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [playing, player]);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status }) => {
      if (status === 'error') onError();
    });
    return () => sub.remove();
  }, [player, onError]);

  return (
    <View className="rounded-[20px] overflow-hidden" style={{ aspectRatio: 16 / 9, backgroundColor: '#0B1424' }}>
      <View
        style={{ flex: 1 }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={labels.animationLabel.replace('{name}', name)}
      >
        <VideoView
          player={player}
          style={{ flex: 1 }}
          contentFit="cover"
          nativeControls={false}
          onFirstFrameRender={() => setStarted(true)}
        />
        {!started && (
          <Image
            source={video.poster}
            resizeMode="cover"
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          />
        )}
      </View>
      <Pressable
        onPress={() => setPlaying((p) => !p)}
        className="absolute bottom-0 left-0 items-center justify-center active:opacity-60"
        style={{ width: 44, height: 44 }}
        accessibilityRole="button"
        accessibilityLabel={playing ? labels.pauseAnimation : labels.playAnimation}
      >
        <Ionicons name={playing ? 'pause' : 'play'} size={18} color="#E5E7EB" />
      </Pressable>
    </View>
  );
}
