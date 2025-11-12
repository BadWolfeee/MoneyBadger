"use client";

import { useCallback, useState } from 'react';
import { cn } from '../lib/utils';

export function FileDropzone({ accept = '.csv', onFile }: { accept?: string; onFile: (file: File) => void }) {
  const [hover, setHover] = useState(false);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setHover(false);
      const f = e.dataTransfer.files?.[0];
      if (f) onFile(f);
    },
    [onFile],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setHover(true);
      }}
      onDragLeave={() => setHover(false)}
      onDrop={onDrop}
      className={cn(
        'flex h-28 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground',
        hover ? 'bg-accent/30' : 'bg-transparent',
      )}
    >
      <div className="text-center">
        Przeciągnij plik tutaj lub
        <label className="ml-1 underline cursor-pointer">
          wybierz
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
            }}
          />
        </label>
      </div>
    </div>
  );
}

