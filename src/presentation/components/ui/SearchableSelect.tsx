import { useState, useRef, useEffect } from 'react'
import { ChevronDown, X, Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface SearchableSelectProps<T extends { id: string }> {
  label?: string
  placeholder?: string
  value: string
  displayValue?: string
  onSelect: (id: string, item: T) => void
  onClear: () => void
  onQueryChange?: (query: string) => void
  items: T[] | undefined
  isLoading: boolean
  renderItem: (item: T) => { primary: string; secondary?: string }
  error?: string
}

export function SearchableSelect<T extends { id: string }>({
  label,
  placeholder = 'Search...',
  value,
  displayValue,
  onSelect,
  onClear,
  onQueryChange,
  items,
  isLoading,
  renderItem,
  error,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = label?.toLowerCase().replace(/\s+/g, '-')

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value)
    onQueryChange?.(e.target.value)
    if (!open) setOpen(true)
  }

  function handleInputFocus() {
    setOpen(true)
  }

  function handleSelect(item: T) {
    onSelect(item.id, item)
    setQuery('')
    setOpen(false)
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation()
    onClear()
    setQuery('')
    onQueryChange?.('')
    setOpen(false)
    // Refocus the input after clearing
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (items && items.length > 0) {
        handleSelect(items[0])
      }
    }
  }

  const hasSelection = Boolean(value && displayValue)

  return (
    <div className="w-full" ref={containerRef}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {/* Trigger area */}
        <div
          className={cn(
            'flex h-10 w-full items-center rounded-lg border bg-white px-3 py-2 text-sm transition-colors',
            'focus-within:outline-none focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent',
            error ? 'border-red-400 focus-within:ring-red-400' : 'border-slate-200'
          )}
        >
          {hasSelection ? (
            /* Selected chip */
            <span className="bg-brand-50 text-brand-700 border border-brand-200 rounded-lg px-2.5 py-1 text-sm flex items-center gap-1.5 max-w-full overflow-hidden">
              <span className="truncate">{displayValue}</span>
              <button
                type="button"
                onClick={handleClear}
                className="shrink-0 text-brand-500 hover:text-brand-700 focus:outline-none"
                aria-label="Clear selection"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ) : (
            /* Search input */
            <>
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                value={query}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="flex-1 bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none min-w-0"
                autoComplete="off"
              />
              <ChevronDown
                className={cn(
                  'ml-2 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150',
                  open && 'rotate-180'
                )}
              />
            </>
          )}
        </div>

        {/* Dropdown */}
        {open && !hasSelection && (
          <div className="absolute z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden max-h-52 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 px-3 py-4 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading…</span>
              </div>
            ) : !items || items.length === 0 ? (
              <div className="px-3 py-4 text-sm text-slate-400 text-center">
                {query.trim() ? 'No results' : 'Type to search'}
              </div>
            ) : (
              items.map((item) => {
                const { primary, secondary } = renderItem(item)
                return (
                  <div
                    key={item.id}
                    onMouseDown={(e) => {
                      // Use mousedown so it fires before the input blur event
                      e.preventDefault()
                      handleSelect(item)
                    }}
                    className="px-3 py-2.5 hover:bg-slate-50 cursor-pointer flex flex-col gap-0.5"
                  >
                    <span className="text-sm font-medium text-slate-900 truncate">{primary}</span>
                    {secondary && (
                      <span className="text-xs text-slate-500 truncate">{secondary}</span>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
