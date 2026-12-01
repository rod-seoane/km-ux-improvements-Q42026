import { commands } from '@uiw/react-md-editor';

export const MD_EDITOR_COMMANDS = [
  commands.group(
    [
      commands.heading,
      commands.heading1,
      commands.heading2,
      commands.heading3,
      commands.heading4,
      commands.heading5,
      commands.heading6
    ],
    {
      name: 'title',
      groupName: 'title',
      buttonProps: { 'aria-label': 'Insert title' }
    }
  ),
  commands.bold,
  commands.italic,
  commands.strikethrough,
  commands.divider,
  commands.hr,
  commands.quote,
  commands.divider,
  commands.unorderedListCommand,
  commands.checkedListCommand,
  commands.orderedListCommand,
  commands.divider,
  commands.table,
  commands.link,
  commands.code
];

export const MD_EDITOR_EXTRA_COMMANDS = [
  commands.codeEdit,
  commands.codeLive,
  commands.codePreview,
  commands.divider,
  commands.fullscreen
];
