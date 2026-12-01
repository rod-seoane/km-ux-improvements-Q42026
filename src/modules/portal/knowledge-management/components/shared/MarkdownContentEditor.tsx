import { useRef, useState } from 'react';
import {
  FileDashedIcon,
  TextHIcon,
  TextBIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
  MinusIcon,
  QuotesIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  CheckSquareIcon,
  TextIndentIcon,
  TextOutdentIcon,
  TableIcon,
  ImageSquareIcon,
  LinkIcon,
  CodeIcon,
  SquareSplitHorizontalIcon,
  ScanIcon
} from '@phosphor-icons/react';
import MDEditor, { commands, type ICommand } from '@uiw/react-md-editor';
import { Button } from '@@/ui/primitives/button';
import { Switch } from '@@/ui/primitives/switch';
import { Select } from '@@/ui/primitives/select';
import { SelectTrigger } from '@@/ui/primitives/select';
import { SelectValue } from '@@/ui/primitives/select';
import { SelectContent } from '@@/ui/primitives/select';
import { SelectItem } from '@@/ui/primitives/select';
import { cn } from '@@/lib/utils';
import { Dropdown } from '@@/ui/components/Dropdown/Dropdown';
import { ARTICLE_TEMPLATES } from '@@/modules/portal/knowledge-management/templates';
import {
  MD_EDITOR_COMMANDS,
  MD_EDITOR_EXTRA_COMMANDS
} from '@@/modules/portal/knowledge-management/components/shared/mdEditorConfig';

const TEMPLATE_OPTIONS = ARTICLE_TEMPLATES.map(({ id, label }) => ({ value: id, label }));
interface MarkdownContentEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: number;
  /** Show the template/blank chooser inside the empty editor when creating an article. */
  starter?: boolean;
}

/** Shared article editor; the optional starter keeps new-article choices inside its writing pane. */
const MarkdownContentEditor = ({ value, onChange, height = 600, starter = false }: MarkdownContentEditorProps) => {
  const [started, setStarted] = useState(Boolean(value.trim()));
  const [scroll, setScroll] = useState(true);
  const [split, setSplit] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const handleTemplateSelect = (templateId: string) => {
    const template = ARTICLE_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    setStarted(true);
    onChange(template.content);
  };
  const withIcon = (command: ICommand, Icon: typeof TextHIcon): ICommand => ({
    ...command,
    icon: <Icon aria-hidden size={18} />,
    render: (item, disabled, execute) => (
      <Button
        type='button'
        variant='ghost'
        size='icon-xs'
        disabled={disabled}
        aria-label={command.buttonProps?.['aria-label'] ?? command.name}
        title={command.buttonProps?.title}
        onClick={() => {
          setStarted(true);
          execute(item);
        }}
      >
        <Icon aria-hidden size={18} />
      </Button>
    )
  });
  const indent: ICommand = {
    name: 'Indent',
    keyCommand: 'indent',
    execute: (state, api) => {
      api.replaceSelection('  ' + state.selectedText.replace(/\n/g, '\n  '));
    }
  };
  const outdent: ICommand = {
    name: 'Outdent',
    keyCommand: 'outdent',
    execute: (state, api) => {
      api.replaceSelection(state.selectedText.replace(/^ {1,2}/gm, ''));
    }
  };
  const starterCommands = [
    withIcon(commands.heading, TextHIcon),
    withIcon(commands.bold, TextBIcon),
    withIcon(commands.italic, TextItalicIcon),
    withIcon(commands.strikethrough, TextStrikethroughIcon),
    commands.divider,
    withIcon(commands.hr, MinusIcon),
    withIcon(commands.quote, QuotesIcon),
    commands.divider,
    withIcon(commands.unorderedListCommand, ListBulletsIcon),
    withIcon(commands.orderedListCommand, ListNumbersIcon),
    withIcon(commands.checkedListCommand, CheckSquareIcon),
    withIcon(indent, TextIndentIcon),
    withIcon(outdent, TextOutdentIcon),
    commands.divider,
    withIcon(commands.table, TableIcon),
    withIcon(commands.image, ImageSquareIcon),
    withIcon(commands.link, LinkIcon),
    commands.divider,
    withIcon(commands.code, CodeIcon),
    commands.divider,
    {
      name: 'Scroll',
      keyCommand: 'scroll',
      render: () => (
        <div className='flex items-center gap-2 px-2'>
          <Switch size='small' checked={scroll} onCheckedChange={setScroll} aria-label='Scroll editor' />
          <span className='text-caption-read'>Scroll</span>
        </div>
      )
    }
  ];
  const starterExtra: ICommand[] = [
    {
      name: 'Split editor',
      keyCommand: 'split-editor',
      render: () => (
        <Button
          type='button'
          variant='ghost'
          size='icon-xs'
          aria-label='Split editor preview'
          aria-pressed={split}
          onClick={() => setSplit(!split)}
        >
          <SquareSplitHorizontalIcon aria-hidden size={24} />
        </Button>
      )
    },
    withIcon(commands.fullscreen, ScanIcon)
  ];
  return (
    <>
      {!starter && (
        <div className='mb-4'>
          <Dropdown
            value={null}
            options={TEMPLATE_OPTIONS}
            onChange={handleTemplateSelect}
            placeholder='Select a template...'
            className='w-64 flex-none'
          />
        </div>
      )}
      <div
        ref={root}
        className={cn(
          'relative overflow-hidden rounded-sm border border-neutral-200',
          starter &&
            '[&_.wmde-markdown]:font-sans! [&_.wmde-markdown]:text-body-primary! [&_.wmde-markdown_h1]:text-h1! [&_.wmde-markdown_h1]:font-normal! [&_.wmde-markdown_h1]:border-0! [&_.wmde-markdown_h2]:text-h3! [&_.wmde-markdown_h2]:font-normal! [&_.wmde-markdown_h2]:border-0! [&_.wmde-markdown_p]:mb-0! [&_.w-md-editor-text]:text-sm! [&_.w-md-editor-text-pre>code]:text-sm! [&_.w-md-editor-text-pre_*]:text-body-primary! [&_.w-md-editor-text-input]:text-sm! [&_.w-md-editor-toolbar]:min-h-12! [&_.w-md-editor-toolbar]:h-auto! [&_.w-md-editor-toolbar]:shrink-0! [&_.w-md-editor-toolbar]:flex-nowrap! [&_.w-md-editor-toolbar]:overflow-visible! [&_.w-md-editor-toolbar_ul]:flex! [&_.w-md-editor-toolbar_ul]:min-w-0! [&_.w-md-editor-toolbar_ul:first-child]:flex-1! [&_.w-md-editor-toolbar_ul:first-child]:flex-wrap! [&_.w-md-editor-toolbar_ul:last-child]:shrink-0! [&_.w-md-editor-toolbar_ul]:items-center! [&_.w-md-editor-toolbar_ul]:whitespace-nowrap! [&_.w-md-editor-toolbar]:bg-surface-subtle! [&_.w-md-editor-toolbar]:px-2! [&_.w-md-editor-toolbar]:py-3! [&_.w-md-editor-toolbar_li]:h-6! [&_.w-md-editor-toolbar_button]:size-6! [&_.w-md-editor-toolbar_button]:p-0! [&_.w-md-editor-toolbar_svg]:size-4!'
        )}
        data-color-mode='light'
      >
        <MDEditor
          value={value}
          onChange={(next) => onChange(next || '')}
          height={height}
          preview={starter && !split ? 'edit' : 'live'}
          visibleDragbar={false}
          enableScroll={starter ? scroll : undefined}
          textareaProps={{ 'aria-label': 'Article content', placeholder: starter ? '' : undefined }}
          commands={starter ? starterCommands : MD_EDITOR_COMMANDS}
          extraCommands={starter ? starterExtra : MD_EDITOR_EXTRA_COMMANDS}
        />
        {starter && !started && !value && (
          <div
            className={cn(
              'absolute top-12 left-0 flex flex-wrap items-center gap-3 bg-surface-section p-4',
              split ? 'w-1/2' : 'w-full'
            )}
          >
            <Select onValueChange={handleTemplateSelect}>
              <SelectTrigger aria-label='Select Template' size='sm' className='w-[157px] shrink-0'>
                <SelectValue placeholder='Select Template' />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type='button'
              variant='ghost'
              size='xs'
              onClick={() => {
                setStarted(true);
                root.current?.querySelector('textarea')?.focus();
              }}
            >
              <FileDashedIcon aria-hidden />
              Start Blank
            </Button>
          </div>
        )}
      </div>
    </>
  );
};
export default MarkdownContentEditor;
