import type { CSSProperties, ReactNode } from 'react'

/**
 * Fenêtre au comportement de la fiche du Hero : montée en ressort, fond flouté,
 * panneau du bas avec poignée sur mobile (tirer vers le bas pour fermer).
 * La logique est dans Behaviors (openDialog, closeDialog, mountSheets).
 */
export function Sheet({
  id,
  labelledBy,
  className,
  closeLabel = 'Fermer',
  width,
  children,
}: {
  id: string
  labelledBy: string
  className?: string
  closeLabel?: string
  /** Largeur du panneau sur ordinateur, en pixels. */
  width?: number
  children: ReactNode
}) {
  return (
    <dialog
      id={id}
      aria-labelledby={labelledBy}
      className={'lb-sheet' + (className ? ' ' + className : '')}
      style={width ? ({ '--sheet-width': width + 'px' } as CSSProperties) : undefined}
    >
      <div className="lb-sheet-shade" aria-hidden="true" />
      <div className="lb-sheet-panel">
        <div className="lb-sheet-grip" aria-hidden="true" />
        <button type="button" className="lb-sheet-close" data-close aria-label={closeLabel}>
          <svg className="lb-sheet-ico" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="lb-sheet-scroll">{children}</div>
      </div>
    </dialog>
  )
}
