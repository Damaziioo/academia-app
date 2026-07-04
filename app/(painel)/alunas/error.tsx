'use client'

export default function AlunasError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    return (
        <div className="max-w-3xl mx-auto mt-10 p-6">
            <div className="border border-red-200 bg-red-50 rounded p-4">
                <p className="text-red-700 font-medium">Ocorreu um erro:</p>
                <p className="text-red-600 text-sm mt-1">{error.message}</p>
                <button
                    onClick={reset}
                    className="mt-3 text-sm underline text-red-700"
                >
                    Tentar novamente
                </button>
            </div>
        </div>
    )
}
