export function Field({ label, children, helper, style, labelColor }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      <span style={{ fontSize: 13, color: labelColor || '#334155', fontWeight: 600 }}>{label}</span>
      {children}
      {helper && <span style={{ fontSize: 12, color: '#64748b' }}>{helper}</span>}
    </label>
  )
}

export function Input(props) {
  return (
    <input
      {...props}
      style={{
        width: '100%',
        padding: '8px 10px',
        borderRadius: 6,
        border: '1px solid #cbd5e1',
        outline: 'none',
      }}
    />
  )
}

export function Select(props) {
  return (
    <select
      {...props}
      style={{
        width: '100%',
        padding: '8px 10px',
        borderRadius: 6,
        border: '1px solid #cbd5e1',
        outline: 'none',
        background: 'white',
        color: 'black'
      }}
    />
  )
}

export function Fieldset({ legend, children, legendColor }) {
  return (
    <fieldset style={{ border: '1px solid #e5e5e5', borderRadius: 10, padding: 14 }}>
      <legend style={{ padding: '0 8px', color: legendColor || '#0f172a', fontWeight: 700 }}>{legend}</legend>
      {children}
    </fieldset>
  )
}



