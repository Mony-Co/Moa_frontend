import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Heart, MessageCircle, SmilePlus} from 'lucide-react-native';
import {Post, ReactionType, ThemeMode} from '../types';
import {colors, radius} from '../theme';
import {EmotionBadge} from './EmotionBadge';

const reactionMeta: Array<{
  type: ReactionType;
  label: string;
  emoji: string;
}> = [
  {type: 'like', label: '좋아요', emoji: '♥'},
  {type: 'support', label: '응원', emoji: '✦'},
  {type: 'hug', label: '토닥', emoji: '☕'},
];

export function PostCard({
  post,
  theme,
  onReaction,
}: {
  post: Post;
  theme: ThemeMode;
  onReaction: (postId: string, reaction: ReactionType) => void;
}) {
  const accent =
    theme === 'personal'
      ? colors.personal.accent
      : colors.friends.accent;
  const date = new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(post.createdAt));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{post.author.nickname[0]}</Text>
        </View>
        <View style={styles.authorBlock}>
          <Text style={styles.author}>{post.author.nickname}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
        <EmotionBadge emotion={post.emotion} compact />
      </View>

      {post.content ? <Text style={styles.content}>{post.content}</Text> : null}

      {post.tags.length > 0 ? (
        <View style={styles.tags}>
          {post.tags.map(tag => (
            <Text key={tag} style={[styles.tag, {color: accent}]}>
              #{tag}
            </Text>
          ))}
        </View>
      ) : null}

      {theme === 'friends' ? (
        <View style={styles.actions}>
          {reactionMeta.map(item => (
            <Pressable
              key={item.type}
              accessibilityRole="button"
              accessibilityLabel={`${item.label} 반응`}
              onPress={() => onReaction(post.id, item.type)}
              style={({pressed}) => [
                styles.reaction,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.reactionEmoji}>{item.emoji}</Text>
              <Text style={styles.reactionCount}>
                {post.reactions[item.type].length}
              </Text>
            </Pressable>
          ))}
          <View style={styles.commentHint}>
            <MessageCircle size={15} color={colors.muted} />
            <Text style={styles.commentText}>댓글</Text>
          </View>
        </View>
      ) : (
        <View style={styles.privateHint}>
          <Heart size={14} color={accent} />
          <Text style={[styles.privateText, {color: accent}]}>
            나만 볼 수 있는 기록
          </Text>
          <SmilePlus size={14} color={accent} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 18,
    marginBottom: 14,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: '#5A4B3B',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  header: {flexDirection: 'row', alignItems: 'center'},
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1ECE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {fontSize: 16, fontWeight: '800', color: colors.ink},
  authorBlock: {flex: 1, marginLeft: 10},
  author: {fontSize: 14, fontWeight: '800', color: colors.ink},
  date: {fontSize: 10, color: colors.muted, marginTop: 2},
  content: {
    color: '#4A443F',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 15,
  },
  tags: {flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12},
  tag: {fontSize: 11, fontWeight: '700'},
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1ECE7',
  },
  reaction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F7F4F0',
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  pressed: {opacity: 0.55},
  reactionEmoji: {fontSize: 13, color: colors.ink},
  reactionCount: {fontSize: 11, fontWeight: '700', color: colors.ink},
  commentHint: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentText: {fontSize: 11, color: colors.muted},
  privateHint: {
    marginTop: 14,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#F1ECE7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  privateText: {fontSize: 10, fontWeight: '700'},
});
