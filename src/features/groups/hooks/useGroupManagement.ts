import {useState} from 'react';
import {useApp} from '../../../state/AppContext';

export function useGroupManagement() {
  const {groups, selectedGroup, selectGroup, createGroup, joinGroup} = useApp();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [message, setMessage] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const handleCreate = () => {
    if (!groupName.trim()) {
      return;
    }
    createGroup(groupName);
    setGroupName('');
    setCreateOpen(false);
  };

  const handleJoin = () => {
    setMessage(joinGroup(inviteCode));
    setInviteCode('');
  };

  return {
    createOpen,
    groupName,
    groups,
    handleCreate,
    handleJoin,
    inviteCode,
    message,
    selectedGroup,
    selectGroup,
    setCreateOpen,
    setGroupName,
    setInviteCode,
  };
}
