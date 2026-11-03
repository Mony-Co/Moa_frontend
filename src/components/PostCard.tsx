import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Crown,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Smile,
  Trash2,
} from 'lucide-react-native';
import { Post, ReactionType, ThemeMode } from '../types';
import { colors, radius } from '../theme';
import { EmotionImage } from './EmotionImage';
import { PostPhotoImage } from './PostPhotoImage';
import {formatPostTimestamp} from '../features/feed/model/formatPostTimestamp';

const reactionMeta: Array<{
  type: ReactionType;
  label: string;
  emoji: string;
}> = [
  { type: 'like', label: '좋아요', emoji: '👍' },
  { type: 'support', label: '응원', emoji: '✨' },
  { type: 'hug', label: '안아주기', emoji: '🤗' },
];

const emotionAdjectives: Record<Post['emotion'], string> = {
  joy: '기쁜',
  sadness: '슬픈',
  anger: '화난',
  anxiety: '불안한',
  calm: '평온한',
  tired: '피곤한',
};

export function PostCard({
  post,
  theme,
  onReaction,
  reactionPending = false,
  isRepresentative = false,
  onRepresentativeSelect,
  onRepresentativeClear,
  onEdit,
  onDelete,
  onComment,
  reactionPickerOpen: controlledPickerOpen,
  onReactionPickerOpenChange,
  menuOpen: controlledMenuOpen,
  onMenuOpenChange,
}: {
  post: Post;
  theme: ThemeMode;
  onReaction: (postId: string, reaction: ReactionType) => void;
  reactionPending?: boolean;
  isRepresentative?: boolean;
  onRepresentativeSelect?: () => void;
  onRepresentativeClear?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onComment?: () => void;
  reactionPickerOpen?: boolean;
  onReactionPickerOpenChange?: (open: boolean) => void;
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isPickerOpen = controlledPickerOpen ?? pickerOpen;
  const setReactionPickerOpen = (open: boolean) => {
    if (onReactionPickerOpenChange) {
      onReactionPickerOpenChange(open);
      return;
    }
    setPickerOpen(open);
  };
  const isMenuOpen = controlledMenuOpen ?? menuOpen;
  const setMoreMenuOpen = (open: boolean) => {
    if (onMenuOpenChange) {
      onMenuOpenChange(open);
      return;
    }
    setMenuOpen(open);
  };
  const accent =
    theme === 'personal' ? colors.personal.accent : colors.friends.accent;
  const tagColor = theme === 'friends' ? '#424943' : accent;
  const tagBackground = theme === 'friends' ? '#E7EAE7' : `${accent}10`;
  const timestamp = formatPostTimestamp(post.createdAt, theme);
  const isEmotionShare = post.type === 'friend_emotion';
  const myReactions = post.myReactions ?? [];

  return (
    <View
      style={[
        styles.card,
        theme === 'friends' && styles.friendCard,
        theme === 'personal' && styles.personalCard,
        isMenuOpen && styles.cardWithOpenMenu,
      ]}
      onTouchStart={() => {
        if (isPickerOpen) { setReactionPickerOpen(false); }
      }}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.avatar,
            theme === 'friends' ? styles.friendAvatar : styles.personalAvatar,
            theme === 'friends' && styles.friendAvatarSize,
            theme === 'personal' && styles.personalAvatarSize,
          ]}
        >
          {theme === 'personal' ? (
            <EmotionImage emotion={post.emotion} size={37} />
          ) : (
            <Text style={styles.avatarText}>{post.author.nickname[0]}</Text>
          )}
        </View>
        <View style={styles.authorBlock}>
          {theme === 'personal' ? (
            <Text style={[styles.author, styles.personalAuthor]}>
              <EmotionTitle post={post} />
            </Text>
          ) : (
            <Text style={[styles.author, styles.friendAuthor]}>
              {post.author.nickname}
            </Text>
          )}
          <Text
            style={[
              styles.date,
              theme === 'personal' && styles.personalDate,
              theme === 'friends' && styles.friendDate,
            ]}
          >
            {timestamp}
          </Text>
        </View>
        <View testID={`post-header-actions-${post.id}`} style={styles.headerActions}>
          {theme === 'personal' ? (
            <Pressable
              accessibilityRole="button"
              testID={`representative-button-${post.id}`}
              accessibilityLabel={
                isRepresentative ? '대표 감정 해제' : '대표 감정으로 지정'
              }
              disabled={
                isRepresentative
                  ? !onRepresentativeClear
                  : !onRepresentativeSelect
              }
              onPress={
                isRepresentative
                  ? onRepresentativeClear
                  : onRepresentativeSelect
              }
              style={[
                styles.representative,
                isRepresentative && styles.representativeSelected,
              ]}
            >
              <Crown
                size={17}
                color={isRepresentative ? colors.personal.accent : '#9C958C'}
                fill={isRepresentative ? colors.personal.accent : 'none'}
                strokeWidth={2}
              />
            </Pressable>
          ) : null}
          {onEdit || onDelete ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="게시물 메뉴"
              onTouchStart={event => event.stopPropagation()}
              onPress={() => setMoreMenuOpen(!isMenuOpen)}
              style={[
                styles.moreButton,
                theme === 'personal' && styles.personalMoreButton,
              ]}
            >
              <MoreHorizontal
                size={theme === 'personal' ? 20 : 16}
                color="#B4B7B2"
              />
            </Pressable>
          ) : null}
        </View>
        {isMenuOpen && (onEdit || onDelete) ? (
          <View
            style={styles.moreMenu}
            onTouchStart={event => event.stopPropagation()}
          >
            {onEdit ? (
              <Pressable
                onPress={() => {
                  setMoreMenuOpen(false);
                  onEdit();
                }}
                style={styles.moreMenuItem}
              >
                <Pencil size={13} color={colors.ink} />
                <Text style={styles.moreMenuText}>수정</Text>
              </Pressable>
            ) : null}
            {onDelete ? (
              <Pressable
                onPress={() => {
                  setMoreMenuOpen(false);
                  onDelete();
                }}
                style={styles.moreMenuItem}
              >
                <Trash2 size={13} color="#DC5A68" />
                <Text style={styles.deleteMenuText}>삭제</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      {isEmotionShare ? (
        <View style={styles.emotionShare}>
          <EmotionImage emotion={post.emotion} size={56} />
          <Text testID="emotion-share-message" style={styles.emotionShareText}>
            {post.author.nickname}님이{' '}
            <Text style={styles.emotionEmphasis}>
              {emotionAdjectives[post.emotion]}
            </Text>{' '}
            감정을 전했어요
          </Text>
        </View>
      ) : post.content ? (
        <Text
          style={[
            styles.content,
            theme === 'personal' && styles.personalContent,
            theme === 'friends' && styles.friendContent,
          ]}
        >
          {post.content}
        </Text>
      ) : null}

      {post.photoUrl ? (
        <PostPhotoImage photoUrl={post.photoUrl} style={[styles.photo, styles.personalPhoto]} />
      ) : null}

      {post.tags.length > 0 ? (
        <View
          style={[styles.tags, theme === 'personal' && styles.personalTags]}
        >
          {post.tags.map(tag => (
            <View
              key={tag}
              style={[
                styles.tag,
                theme === 'personal' && styles.personalTag,
                { backgroundColor: tagBackground },
              ]}
            >
              <Text
                style={[
                  styles.tagText,
                  theme === 'personal' && styles.personalTagText,
                  { color: tagColor },
                ]}
              >
                #{tag}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {theme === 'friends' ? (
        <>
          {isPickerOpen ? (
            <View style={styles.reactionPicker} onTouchStart={event => event.stopPropagation()}>
              {reactionMeta.map(item => (
                <Pressable
                  key={item.type}
                  disabled={reactionPending}
                  accessibilityRole="button"
                  accessibilityState={{selected: myReactions.includes(item.type), disabled: reactionPending}}
                  accessibilityLabel={`${item.label} 반응 ${myReactions.includes(item.type) ? '취소' : '선택'}`}
                  onPress={() => {
                    onReaction(post.id, item.type);
                    setReactionPickerOpen(false);
                  }}
                  style={[styles.pickerItem, myReactions.includes(item.type) && styles.pickerItemSelected]}
                >
                  <Text style={styles.pickerEmoji}>{item.emoji}</Text>
                  <Text style={styles.pickerLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="공감 반응 선택"
              disabled={reactionPending}
              accessibilityState={{selected: myReactions.length > 0, disabled: reactionPending}}
              onTouchStart={event => event.stopPropagation()}
              onPress={() => setReactionPickerOpen(!isPickerOpen)}
              style={[
                styles.reaction,
                (isPickerOpen || myReactions.length > 0) && styles.reactionMainSelected,
              ]}
            >
              <Smile size={13} color={accent} />
              <Text style={[styles.actionLabel, { color: accent }]}>공감</Text>
            </Pressable>
            {reactionMeta.map(item =>
              (post.reactionCounts?.[item.type] ?? post.reactions[item.type].length) > 0 ? (
                <Pressable
                  key={item.type}
                  accessibilityLabel={`${item.label} 반응${myReactions.includes(item.type) ? ', 내가 공감함' : ''}`}
                  accessibilityRole="button"
                  accessibilityState={{selected: myReactions.includes(item.type), disabled: reactionPending}}
                  disabled={reactionPending}
                  onPress={() => onReaction(post.id, item.type)}
                  style={[styles.reaction, myReactions.includes(item.type) && styles.reactionSelected]}
                >
                  <Text style={styles.reactionEmoji}>{item.emoji}</Text>
                  <Text style={styles.reactionCount}>
                    {post.reactionCounts?.[item.type] ?? post.reactions[item.type].length}
                  </Text>
                </Pressable>
              ) : null,
            )}
            {onComment ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`댓글 ${post.commentCount ?? 0}개 보기`} onPress={onComment} style={styles.commentHint}>
                <MessageCircle size={13} color={colors.muted} />
                <Text style={styles.commentText}>댓글 {post.commentCount ?? 0}</Text>
              </Pressable>
            ) : null}
          </View>
        </>
      ) : null}
    </View>
  );
}

function EmotionTitle({ post }: { post: Post }) {
  const titles: Record<Post['emotion'], string> = {
    joy: '기쁨',
    sadness: '슬픔',
    anger: '화남',
    anxiety: '불안',
    calm: '평온',
    tired: '피곤',
  };
  return <Text>{titles[post.emotion]}</Text>;
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 15,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#ECECE7',
    shadowColor: '#5A4B3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  cardWithOpenMenu: {zIndex: 1, elevation: 2},
  friendCard: {
    marginHorizontal: 10,
    marginBottom: 16,
    padding: 18,
    borderRadius: 18,
    borderColor: colors.friends.border,
  },
  personalCard: {
    marginHorizontal: 10,
    marginBottom: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 0,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DDE3DE',
  },
  friendAvatar: { backgroundColor: '#EAF2EE' },
  friendAvatarSize: {width: 42, height: 42, borderRadius: 21},
  personalAvatar: { backgroundColor: '#EEF4EA' },
  personalAvatarSize: { width: 42, height: 42, borderRadius: 21 },
  avatarText: { fontSize: 14, fontWeight: '900', color: colors.ink },
  authorBlock: { flex: 1, marginLeft: 8 },
  author: { fontSize: 13, fontWeight: '900', color: colors.ink },
  personalAuthor: { fontSize: 17 },
  friendAuthor: {fontSize: 15},
  date: { fontSize: 9, color: colors.muted, marginTop: 3 },
  personalDate: { fontSize: 11, marginTop: 5 },
  friendDate: {fontSize: 11, marginTop: 5},
  headerActions: {flexDirection: 'row', alignItems: 'center', gap: 2},
  moreButton: {
    width: 34,
    height: 34,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  personalMoreButton: { width: 34, height: 34 },
  moreMenu: {
    position: 'absolute',
    top: 36,
    right: 0,
    zIndex: 20,
    minWidth: 54,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors.white,
    shadowColor: '#222',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 5,
  },
  moreMenuItem: {
    height: 29,
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  moreMenuText: { fontSize: 11, fontWeight: '800', color: colors.ink },
  deleteMenuText: { fontSize: 11, fontWeight: '800', color: '#DC5A68' },
  content: {
    color: '#4B4C48',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
  },
  personalContent: { fontSize: 15, lineHeight: 24, marginTop: 16 },
  friendContent: {fontSize: 15, lineHeight: 24, marginTop: 16},
  emotionShare: {
    marginTop: 13,
    minHeight: 150,
    padding: 18,
    borderWidth: 1.2,
    borderColor: colors.friends.border,
    borderRadius: 10,
    backgroundColor: '#F7FAF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emotionShareText: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: colors.ink,
  },
  emotionEmphasis: {
    color: '#2B6F59',
    fontSize: 17,
    fontWeight: '900',
  },
  photo: {
    height: 172,
    marginTop: 14,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2B211C',
  },
  personalPhoto: { height: 198, marginTop: 16, borderRadius: 14 },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  personalTags: { gap: 7, marginTop: 14 },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personalTag: { paddingHorizontal: 10, paddingVertical: 6 },
  tagText: {fontSize: 10, fontWeight: '800'},
  personalTagText: { fontSize: 11 },
  representative: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ECE9E4',
    borderRadius: radius.pill,
    backgroundColor: '#FCFBF9',
  },
  representativeSelected: {
    borderColor: `${colors.personal.accent}55`,
    backgroundColor: `${colors.personal.accent}12`,
  },
  reactionPicker: {
    position: 'absolute',
    left: 13,
    bottom: 43,
    zIndex: 10,
    flexDirection: 'row',
    paddingHorizontal: 7,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#343A37',
    borderRadius: 12,
    backgroundColor: colors.white,
    shadowColor: '#222',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  pickerItem: {
    minWidth: 67,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pickerEmoji: { fontSize: 15 },
  pickerLabel: { fontSize: 10, fontWeight: '700', color: colors.ink },
  actions: {
    minHeight: 32,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
  },
  reaction: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#F0F0EB',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: '#FAFAF9',
  },
  reactionSelected: {
    borderColor: colors.friends.accent,
  },
  reactionMainSelected: {
    borderColor: colors.friends.accent,
  },
  pickerItemSelected: {
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.friends.accent,
  },
  actionLabel: {fontSize: 11, fontWeight: '800'},
  reactionEmoji: {fontSize: 13},
  reactionCount: {fontSize: 11, fontWeight: '800', color: colors.ink},
  commentHint: {
    marginLeft: 'auto',
    minHeight: 44,
    minWidth: 64,
    justifyContent: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentText: {fontSize: 11, color: colors.muted},
});
