import { useLayoutEffect, useRef } from 'react';
import type { FrameProps } from './SheetFrame';

export default function SheetFrame({children,title,onClose}:FrameProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} className="planner-sheet" aria-label={title}
    onCancel={event=>{event.preventDefault();onClose();}}>
    {children}
  </dialog>;
}
