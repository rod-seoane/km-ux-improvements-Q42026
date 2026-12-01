export function DropdownListEmptyState({ message }: { message: string }) {
  return (
    <li
      data-slot='dropdown-empty'
      role='option'
      aria-disabled='true'
      className='px-3 py-2 text-sm leading-5 text-neutral-500'
    >
      {message}
    </li>
  );
}
