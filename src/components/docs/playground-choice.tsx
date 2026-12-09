'use client';

import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';

/** A playground choice uses the same menu and button as the documented system. */
export function PlaygroundChoice<T extends string>({
  label, value, options, onValueChange, disabled = false,
}: {
  label: string;
  value: T;
  options: readonly (T | { value: T; label: string })[];
  onValueChange: (value: T) => void;
  disabled?: boolean;
}) {
  const choices = options.map(option => typeof option === 'string'
    ? { value: option, label: option } : option);
  const selectedLabel = choices.find(option => option.value === value)?.label ?? value;
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="outline" disabled={disabled}
        aria-label={`${label}: ${selectedLabel}`} data-value={value} className="mt-2 w-full !justify-between">
        {selectedLabel}
        <ChevronDown size={16} aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" aria-label={label}>
      <DropdownMenuRadioGroup value={value} onValueChange={next => {
        const choice = choices.find(option => option.value === next);
        if (choice) onValueChange(choice.value);
      }}>
        {choices.map(option => <DropdownMenuRadioItem key={option.value} value={option.value} data-value={option.value}>
          {option.label}
        </DropdownMenuRadioItem>)}
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>;
}
