import {Post} from '../../../types';

export type PersonalFeedStatus = 'loading' | 'ready' | 'error';

export interface PersonalFeedDateGroup {
  date: string;
  posts: Post[];
}
