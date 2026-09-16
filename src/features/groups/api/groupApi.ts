import {apiRequest} from '../../../services/apiClient';
import {Group} from '../../../types';

interface GroupListApiResponse {
  groups: GroupApiResponse[];
}

interface GroupApiResponse {
  id: number;
  name: string;
  inviteCode: string;
  members: Array<{
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  }>;
}

function toGroup(group: GroupApiResponse): Group {
  return {
    id: String(group.id),
    name: group.name,
    inviteCode: group.inviteCode,
    members: group.members.map(member => ({
      id: String(member.id),
      nickname: member.nickname,
      profileImageUrl: member.profileImageUrl ?? undefined,
    })),
  };
}

export async function fetchFriendGroups(): Promise<Group[]> {
  const response = await apiRequest<GroupListApiResponse>('/groups');
  return response.groups.map(toGroup);
}

export async function createFriendGroup(name: string): Promise<Group> {
  const response = await apiRequest<GroupApiResponse>('/groups', {
    method: 'POST',
    body: {name},
  });
  return toGroup(response);
}

export async function joinFriendGroup(inviteCode: string): Promise<Group> {
  const response = await apiRequest<GroupApiResponse>('/groups/join', {
    method: 'POST',
    body: {inviteCode: inviteCode.trim()},
  });
  return toGroup(response);
}

export async function leaveFriendGroup(groupId: string): Promise<void> {
  await apiRequest<void>(`/groups/${groupId}`, {method: 'DELETE'});
}
