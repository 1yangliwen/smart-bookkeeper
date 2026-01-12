export default function LoadingSpinner({ size = 24, className = "" }) {
    return (
        <div
            className={`animate-spin ${className}`}
            style={{
                width: size,
                height: size,
                border: '2px solid var(--border)',
                borderTopColor: 'var(--accent)',
                borderRadius: '50%'
            }}
        />
    );
}
