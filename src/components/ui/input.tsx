import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-9 w-full rounded-md border border-[#E5E5E5] bg-white px-3 py-1.5 text-sm text-[#111111] placeholder:text-[#A3A3A3] transition-colors focus-visible:outline-none focus-visible:border-[#111111] focus-visible:ring-1 focus-visible:ring-[#111111] disabled:cursor-not-allowed disabled:bg-[#F5F5F5] disabled:text-[#737373]',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
