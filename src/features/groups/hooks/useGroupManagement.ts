import {useCallback, useRef, useState} from 'react';
import {Group} from '../../../types';
import {useApp} from '../../../state/AppContext';

export function useGroupManagement() {
  const {
    groups,
    friendGroupsStatus,
    friendGroupsError,
    refreshFriendGroups,
    selectedGroup,
    selectGroup,
    createGroup,
    joinGroup,
    leaveGroup,
  } = useApp();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [message, setMessage] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [groupToLeave, setGroupToLeave] = useState<Group | null>(null);
  const [leaveError, setLeaveError] = useState('');
  const [isLeaving, setIsLeaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshingRef = useRef(false);

  const handleRefresh = useCallback(async () => {
    if (friendGroupsStatus === 'loading' || refreshingRef.current) {
      return;
    }

    refreshingRef.current = true;
    setIsRefreshing(true);
    try {
      await refreshFriendGroups(
        friendGroupsStatus === 'ready' ? 'pull' : undefined,
      );
    } finally {
      refreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, [friendGroupsStatus, refreshFriendGroups]);

  const handleCreate = async () => {
    if (!groupName.trim() || isCreating) {
      return;
    }
    setCreateError('');
    setIsCreating(true);
    try {
      await createGroup(groupName);
      setGroupName('');
      setCreateOpen(false);
    } catch (error) {
      setCreateError(
        error instanceof Error
          ? error.message
          : '그룹을 만들지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoin = async () => {
    if (!inviteCode.trim() || isJoining) {
      return;
    }
    setJoinError('');
    setMessage('');
    setIsJoining(true);
    try {
      const group = await joinGroup(inviteCode);
      setMessage(`${group.name}에 참여했습니다.`);
      setInviteCode('');
    } catch (error) {
      setJoinError(
        error instanceof Error
          ? error.message
          : '그룹에 참여하지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setIsJoining(false);
    }
  };

  const openLeaveConfirmation = (group: Group) => {
    setLeaveError('');
    setGroupToLeave(group);
  };

  const closeLeaveConfirmation = () => {
    if (isLeaving) {
      return;
    }
    setLeaveError('');
    setGroupToLeave(null);
  };

  const handleLeave = async () => {
    if (!groupToLeave || isLeaving) {
      return;
    }
    setLeaveError('');
    setIsLeaving(true);
    try {
      await leaveGroup(groupToLeave.id);
      setGroupToLeave(null);
    } catch (error) {
      setLeaveError(
        error instanceof Error
          ? error.message
          : '그룹을 나가지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setIsLeaving(false);
    }
  };

  return {
    createError,
    createOpen,
    friendGroupsError,
    friendGroupsStatus,
    groupName,
    groups,
    handleCreate,
    handleJoin,
    handleLeave,
    handleRefresh,
    isCreating,
    isJoining,
    isLeaving,
    isRefreshing,
    inviteCode,
    joinError,
    leaveError,
    message,
    groupToLeave,
    openLeaveConfirmation,
    closeLeaveConfirmation,
    refreshFriendGroups,
    selectedGroup,
    selectGroup,
    setCreateOpen,
    setGroupName,
    setInviteCode,
  };
}
