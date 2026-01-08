
export interface Attachment {
  id: string;
  url: string;
  type: 'image' | 'video';
  sender: string;
  timestamp: Date;
  suggestedFolder: string;
  status: 'pending' | 'saved' | 'ignored';
  messageText?: string;
}

export interface Folder {
  id: string;
  name: string;
  count: number;
}
