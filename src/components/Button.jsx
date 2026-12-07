export default function Button({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`rounded border border-neutral-300 bg-white px-2 py-0.5 hover:bg-neutral-100 active:bg-neutral-200 ${className}`}
      {...props}
    />
  )
}
