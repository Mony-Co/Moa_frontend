import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { PostCard } from '../src/components/PostCard';
import { AppProvider, useApp } from '../src/state/AppContext';
import { Post } from '../src/types';
import {colors} from '../src/theme';

jest.mock('../src/features/auth/hooks/useAuthSession', () => ({
  useAuthSession: () => ({
    user: null,
    authStatus: 'signedOut',
    authError: null,
    loginWithKakao: jest.fn(),
    logout: jest.fn(),
  }),
}));

const tiredPost: Post = {
  id: 'personal-tired',
  author: { id: 'user_me', nickname: '은정' },
  emotion: 'tired',
  content: '마감 때문에 피곤한 하루였어요.',
  tags: ['마감'],
  createdAt: '2026-08-19T09:00:00+09:00',
  recordDate: '2026-08-19',
  type: 'personal',
  reactions: { like: [], support: [], hug: [] },
};

const joyPost: Post = {
  ...tiredPost,
  id: 'personal-joy',
  emotion: 'joy',
  content: '마감을 끝내서 기쁜 하루였어요.',
};

function RepresentativeEmotionCards() {
  const {
    representativeEmotions,
    toggleRepresentativeEmotion,
    clearRepresentativeEmotion,
  } = useApp();

  return (
    <View>
      {[tiredPost, joyPost].map(post => {
        const representative = representativeEmotions[post.recordDate ?? ''];
        return (
          <PostCard
            key={post.id}
            post={post}
            theme="personal"
            onReaction={jest.fn()}
            isRepresentative={representative?.postId === post.id}
            onRepresentativeSelect={() => toggleRepresentativeEmotion(post)}
            onRepresentativeClear={() =>
              clearRepresentativeEmotion(post.recordDate ?? '')
            }
          />
        );
      })}
      <Text testID="representative-emotion">
        {representativeEmotions['2026-08-19']?.emotion ?? '없음'}
      </Text>
    </View>
  );
}

function DismissiblePostMenu() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <View testID="post-menu-outside" onTouchStart={() => setMenuOpen(false)}>
      <PostCard
        post={tiredPost}
        theme="personal"
        onReaction={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        menuOpen={menuOpen}
        onMenuOpenChange={setMenuOpen}
      />
    </View>
  );
}

describe('PostCard', () => {
  it('개인 기록에는 작성 시각만 표시하고 데모 사진을 만들지 않는다', async () => {
    const view = await render(
      <PostCard
        post={{
          ...joyPost,
          id: 'post_personal_1',
          createdAt: new Date(2026, 7, 19, 21, 42).toISOString(),
          recordDate: '2026-08-18',
        }}
        theme="personal"
        onReaction={jest.fn()}
      />,
    );

    expect(view.getByText('오후 9:42')).toBeOnTheScreen();
    expect(view.queryByText(/8월 19일/)).toBeNull();
    expect(view.queryByLabelText('햄버거 사진')).toBeNull();
  });

  it('친구 피드에는 작성 날짜와 시각을 함께 표시한다', async () => {
    const view = await render(
      <PostCard
        post={{
          ...joyPost,
          id: 'friend-post',
          type: 'friend_post',
          createdAt: new Date(2026, 7, 19, 21, 42).toISOString(),
        }}
        theme="friends"
        onReaction={jest.fn()}
      />,
    );

    expect(view.getByText('8월 19일 · 오후 9:42')).toBeOnTheScreen();
  });

  it('친구 피드 댓글 수를 버튼으로 표시하고 누르면 댓글 열기를 전달한다', async () => {
    const onComment = jest.fn();
    const view = await render(<PostCard
      post={{...joyPost, id: 'friend-post', type: 'friend_emotion', commentCount: 2}}
      theme="friends" onReaction={jest.fn()} onComment={onComment}
    />);

    await fireEvent.press(view.getByLabelText('댓글 2개 보기'));
    expect(onComment).toHaveBeenCalledTimes(1);
  });

  it('다른 사람의 공감 수와 내가 누른 여러 공감을 구분하고 재클릭을 전달한다', async () => {
    const onReaction = jest.fn();
    const view = await render(
      <PostCard
        post={{...joyPost, id: 'friend-post', type: 'friend_post', reactionCounts: {like: 2, support: 1, hug: 1}, myReactions: ['support', 'hug']}}
        theme="friends"
        onReaction={onReaction}
      />,
    );

    expect(view.getByText('2')).toBeOnTheScreen();
    expect(view.getByText('공감')).toBeOnTheScreen();
    expect(view.queryByText('내 공감')).toBeNull();
    expect(view.getByLabelText('좋아요 반응').props.accessibilityState).toMatchObject({selected: false});
    expect(view.getByLabelText('응원 반응, 내가 공감함').props.accessibilityState).toMatchObject({selected: true});
    expect(view.getByLabelText('안아주기 반응, 내가 공감함').props.accessibilityState).toMatchObject({selected: true});
    expect(view.getByLabelText('응원 반응, 내가 공감함')).toHaveStyle({borderColor: colors.friends.accent, backgroundColor: '#FAFAF9'});
    expect(view.getByLabelText('공감 반응 선택')).toHaveStyle({borderColor: colors.friends.accent, backgroundColor: '#FAFAF9'});
    await fireEvent.press(view.getByLabelText('공감 반응 선택'));
    expect(view.getByLabelText('응원 반응 취소').props.accessibilityState).toMatchObject({selected: true});
    expect(view.getByLabelText('좋아요 반응 선택').props.accessibilityState).toMatchObject({selected: false});
    await fireEvent.press(view.getByLabelText('응원 반응, 내가 공감함'));
    expect(onReaction).toHaveBeenCalledWith('friend-post', 'support');
  });

  it('친구 감정 공유에 큰 감정 이미지와 한 줄 문구만 표시한다', async () => {
    const view = await render(
      <PostCard
        post={{
          ...joyPost,
          id: 'friend-joy',
          type: 'friend_emotion',
          content: undefined,
          tags: [],
        }}
        theme="friends"
        onReaction={jest.fn()}
      />,
    );

    expect(view.getByLabelText('joy 감정 이미지')).toHaveStyle({width: 56, height: 56});
    expect(view.getByTestId('emotion-share-message')).toHaveTextContent(
      '은정님이 기쁜 감정을 전했어요',
    );
    expect(view.getByText('기쁜')).toHaveStyle({
      color: '#2B6F59',
      fontSize: 17,
      fontWeight: '900',
    });
    expect(view.queryByText('오늘 하루에 어울리는 따뜻한 공감으로 전해 보세요 ✨')).toBeNull();
  });

  it('같은 날짜에서는 마지막으로 지정한 감정만 대표 감정으로 표시하고 다시 누르면 해제한다', async () => {
    const view = await render(
      <AppProvider>
        <RepresentativeEmotionCards />
      </AppProvider>,
    );

    expect(view.getAllByLabelText('대표 감정으로 지정')).toHaveLength(2);
    expect(
      view.getByTestId('post-header-actions-personal-tired'),
    ).toContainElement(
      view.getByTestId('representative-button-personal-tired'),
    );

    await fireEvent.press(
      view.getByTestId('representative-button-personal-tired'),
    );
    expect(view.getByTestId('representative-emotion')).toHaveTextContent(
      'tired',
    );
    expect(view.getByLabelText('대표 감정 해제')).toBeOnTheScreen();
    expect(view.queryByText('하루의 대표 감정')).toBeNull();

    await fireEvent.press(
      view.getByTestId('representative-button-personal-joy'),
    );
    expect(view.getByTestId('representative-emotion')).toHaveTextContent('joy');
    expect(view.getByLabelText('대표 감정 해제')).toBeOnTheScreen();

    await fireEvent.press(
      view.getByTestId('representative-button-personal-joy'),
    );
    expect(view.getByTestId('representative-emotion')).toHaveTextContent(
      '없음',
    );
    expect(view.queryByText('하루의 대표 감정')).toBeNull();
  });

  it('메뉴 밖을 누르면 게시글 메뉴를 닫는다', async () => {
    const view = await render(<DismissiblePostMenu />);

    await fireEvent.press(view.getByLabelText('게시물 메뉴'));
    expect(view.getByText('수정')).toBeOnTheScreen();

    await fireEvent(view.getByTestId('post-menu-outside'), 'touchStart');
    expect(view.queryByText('수정')).toBeNull();
  });
});
