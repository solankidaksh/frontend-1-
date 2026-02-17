import { cn } from '../lib/utils.js';

export default function Button({ children, variant = 'primary', className, style, ...props }) {
  const baseStyles = {
    padding: '8px 14px',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    border: '1px solid transparent',
    transition: 'transform 120ms ease, box-shadow 120ms ease',
  }
  const variants = {
    primary: {
      background: '#2563eb',
      color: 'white',
      boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
    },
    outline: {
      background: 'white',
      color: '#1f2937',
      border: '1px solid #cbd5e1'
    },
  }
  const hover = {
    transform: props.disabled ? 'none' : 'translateY(-1px)',
  }
  return (
    <button
      {...props}
      className={cn(className)}
      style={{ ...baseStyles, ...variants[variant], ...style }}
      onMouseEnter={(e) => Object.assign(e.currentTarget.style, hover)}
      onMouseLeave={(e) => Object.assign(e.currentTarget.style, { transform: 'none' })}
    >
      {children}
    </button>
  )
}



