import {useState} from 'react';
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
  } = useApp();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [message, setMessage] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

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

  const handleJoin = () => {
    setMessage(joinGroup(inviteCode));
    setInviteCode('');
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
    isCreating,
    inviteCode,
    message,
    refreshFriendGroups,
    selectedGroup,
    selectGroup,
    setCreateOpen,
    setGroupName,
    setInviteCode,
  };
}
