declare module 'emoji-picker-react' {
  import { Component } from 'react';

  interface EmojiClickData {
    emoji: string;
    names: string[];
    unified: string;
    activeSkinTone: string;
  }

  interface EmojiPickerProps {
    onEmojiClick: (event: React.MouseEvent, emojiObject: EmojiClickData) => void;
  }

  export default class Picker extends Component<EmojiPickerProps> {}
}