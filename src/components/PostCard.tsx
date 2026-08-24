import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Smile,
  Star,
  Trash2,
} from 'lucide-react-native';
import { Post, ReactionType, ThemeMode } from '../types';
import { colors, radius } from '../theme';
import { EmotionBadge } from './EmotionBadge';
import { EmotionImage } from './EmotionImage';

const reactionMeta: Array<{
  type: ReactionType;
  label: string;
  emoji: string;
}> = [
  { type: 'like', label: '좋아요', emoji: '👍' },
  { type: 'support', label: '응원', emoji: '✨' },
  { type: 'hug', label: '안아주기', emoji: '🤗' },
];

export function PostCard({
  post,
  theme,
  onReaction,
  isRepresentative = false,
  onRepresentativeSelect,
  onEdit,
  onDelete,
  menuOpen: controlledMenuOpen,
  onMenuOpenChange,
}: {
  post: Post;
  theme: ThemeMode;
  onReaction: (postId: string, reaction: ReactionType) => void;
  isRepresentative?: boolean;
  onRepresentativeSelect?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
  const date = new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
  }).format(new Date(post.createdAt));
  const isEmotionShare = post.type === 'friend_emotion';
  const isFeaturedPersonal =
    theme === 'personal' && post.id === 'post_personal_1';

  return (
    <View
      style={[
        styles.card,
        theme === 'friends' && styles.friendCard,
        theme === 'personal' && styles.personalCard,
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.avatar,
            theme === 'friends' ? styles.friendAvatar : styles.personalAvatar,
            theme === 'personal' && styles.personalAvatarSize,
          ]}
        >
          {theme === 'personal' ? (
            <EmotionImage emotion={post.emotion} size={32} />
          ) : (
            <Text style={styles.avatarText}>{post.author.nickname[0]}</Text>
          )}
        </View>
        <View style={styles.authorBlock}>
          {theme === 'personal' ? (
            <View style={styles.personalTitleRow}>
              <Text style={[styles.author, styles.personalAuthor]}>
                <EmotionTitle post={post} />
              </Text>
              {isRepresentative ? (
                <View style={styles.representativeBadge}>
                  <Text style={styles.representativeBadgeText}>
                    👑 오늘의 대표 감정
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text style={styles.author}>{post.author.nickname}</Text>
          )}
          <Text
            style={[styles.date, theme === 'personal' && styles.personalDate]}
          >
            {date} (월)
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="게시물 메뉴"
          onTouchStart={event => event.stopPropagation()}
          onPress={() => setMoreMenuOpen(!isMenuOpen)}
          style={styles.moreButton}
        >
          <MoreHorizontal
            size={theme === 'personal' ? 18 : 16}
            color="#B4B7B2"
          />
        </Pressable>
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
          <EmotionBadge emotion={post.emotion} compact />
          <Text style={styles.emotionShareText}>
            {post.author.nickname}님이 오늘{' '}
            <Text style={[styles.emotionEmphasis, { color: accent }]}>
              피곤한 감정
            </Text>
            을 전했어요
          </Text>
          <Text style={styles.emotionShareHint}>
            오늘 하루에 어울리는 따뜻한 공감으로 전해 보세요 ✨
          </Text>
        </View>
      ) : post.content ? (
        <Text
          style={[
            styles.content,
            theme === 'personal' && styles.personalContent,
          ]}
        >
          {post.content}
        </Text>
      ) : null}

      {isFeaturedPersonal ? (
        <View
          accessibilityLabel="햄버거 사진"
          style={[styles.photo, styles.personalPhoto]}
        >
          <View style={styles.photoGlow} />
          <Text style={styles.photoEmoji}>🍔</Text>
        </View>
      ) : null}

      {post.tags.length > 0 || theme === 'personal' ? (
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
          {theme === 'personal' ? (
            <Pressable
              accessibilityRole="button"
              testID={`representative-button-${post.id}`}
              accessibilityLabel={
                isRepresentative ? '대표 감정 해제' : '대표 감정으로 지정'
              }
              disabled={!onRepresentativeSelect}
              onPress={onRepresentativeSelect}
              style={[
                styles.representative,
                isRepresentative && styles.representativeSelected,
              ]}
            >
              <Star
                size={15}
                color={isRepresentative ? colors.personal.accent : '#9C958C'}
                fill={isRepresentative ? `${colors.personal.accent}25` : 'none'}
                strokeWidth={2}
              />
              <Text
                style={[
                  styles.representativeText,
                  isRepresentative && styles.representativeSelectedText,
                ]}
              >
                {isRepresentative ? '대표 감정' : '대표 지정'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {theme === 'friends' ? (
        <>
          {pickerOpen ? (
            <View style={styles.reactionPicker}>
              {reactionMeta.map(item => (
                <Pressable
                  key={item.type}
                  onPress={() => {
                    onReaction(post.id, item.type);
                    setPickerOpen(false);
                  }}
                  style={styles.pickerItem}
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
              onPress={() => setPickerOpen(value => !value)}
              style={[styles.reaction, pickerOpen && { borderColor: accent }]}
            >
              <Smile size={13} color={accent} />
              <Text style={[styles.actionLabel, { color: accent }]}>공감</Text>
            </Pressable>
            {reactionMeta.map(item =>
              post.reactions[item.type].length > 0 ? (
                <Pressable
                  key={item.type}
                  accessibilityLabel={`${item.label} 반응`}
                  onPress={() => onReaction(post.id, item.type)}
                  style={styles.reaction}
                >
                  <Text style={styles.reactionEmoji}>{item.emoji}</Text>
                  <Text style={styles.reactionCount}>
                    {post.reactions[item.type].length}
                  </Text>
                </Pressable>
              ) : null,
            )}
            {!isEmotionShare ? (
              <View style={styles.commentHint}>
                <MessageCircle size={13} color={colors.muted} />
                <Text style={styles.commentText}>댓글</Text>
              </View>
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
    marginHorizontal: 13,
    marginBottom: 10,
    padding: 13,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#ECECE7',
    shadowColor: '#5A4B3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  friendCard: { borderColor: '#E5F0E2' },
  personalCard: {
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 15,
    borderRadius: 16,
    borderWidth: 0,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DDE3DE',
  },
  friendAvatar: { backgroundColor: '#EAF2EE' },
  personalAvatar: { backgroundColor: '#EEF4EA' },
  personalAvatarSize: { width: 36, height: 36, borderRadius: 18 },
  avatarText: { fontSize: 12, fontWeight: '900', color: colors.ink },
  authorBlock: { flex: 1, marginLeft: 8 },
  author: { fontSize: 11, fontWeight: '900', color: colors.ink },
  personalAuthor: { fontSize: 13 },
  personalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  representativeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#F6D47A',
    borderRadius: radius.pill,
    backgroundColor: '#FFF9E8',
  },
  representativeBadgeText: {
    fontSize: 7,
    fontWeight: '800',
    color: '#E79D18',
  },
  date: { fontSize: 7, color: colors.muted, marginTop: 3 },
  personalDate: { fontSize: 8, marginTop: 4 },
  moreButton: {
    width: 30,
    height: 30,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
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
  moreMenuText: { fontSize: 9, fontWeight: '800', color: colors.ink },
  deleteMenuText: { fontSize: 9, fontWeight: '800', color: '#DC5A68' },
  content: {
    color: '#4B4C48',
    fontSize: 10,
    lineHeight: 17,
    marginTop: 12,
  },
  personalContent: { fontSize: 12, lineHeight: 20, marginTop: 14 },
  emotionShare: {
    marginTop: 11,
    minHeight: 105,
    padding: 14,
    borderWidth: 1.2,
    borderColor: '#2E3532',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emotionShareText: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 10,
    color: colors.ink,
  },
  emotionEmphasis: { fontWeight: '900' },
  emotionShareHint: {
    marginTop: 8,
    fontSize: 7,
    color: '#9A9B96',
    textAlign: 'center',
  },
  photo: {
    height: 160,
    marginTop: 12,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2B211C',
  },
  personalPhoto: { height: 176, marginTop: 14, borderRadius: 12 },
  photoGlow: {
    position: 'absolute',
    width: 190,
    height: 100,
    borderRadius: 90,
    backgroundColor: '#7D3D18',
    opacity: 0.75,
  },
  photoEmoji: { fontSize: 88 },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
  },
  personalTags: { gap: 6, marginTop: 12 },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personalTag: { paddingHorizontal: 9, paddingVertical: 5 },
  tagText: { fontSize: 7, fontWeight: '800' },
  personalTagText: { fontSize: 8 },
  representative: {
    marginLeft: 'auto',
    minWidth: 82,
    minHeight: 31,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#ECE9E4',
    borderRadius: radius.pill,
    backgroundColor: '#FCFBF9',
  },
  representativeText: { fontSize: 9, fontWeight: '800', color: '#918D87' },
  representativeSelected: {
    borderColor: `${colors.personal.accent}55`,
    backgroundColor: `${colors.personal.accent}12`,
  },
  representativeSelectedText: { color: colors.personal.accent },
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
  pickerEmoji: { fontSize: 13 },
  pickerLabel: { fontSize: 8, fontWeight: '700', color: colors.ink },
  actions: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
  },
  reaction: {
    height: 27,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#E2E6E2',
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: '#FEFFFE',
  },
  actionLabel: { fontSize: 8, fontWeight: '800' },
  reactionEmoji: { fontSize: 10 },
  reactionCount: { fontSize: 8, fontWeight: '800', color: colors.ink },
  commentHint: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  commentText: { fontSize: 8, color: colors.muted },
});
